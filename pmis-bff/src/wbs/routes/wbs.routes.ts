
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from 'fastify';

import { BackendApiError } from '../../common/backend/backend-api.client.js';
import type {
  BackendApiAuthContext,
} from '../../common/backend/backend-api.types.js';
import { requireSession } from '../../common/auth/require-session.js';
import {
  wbsCreateSchema,
  wbsIdParamSchema,
  wbsParentIdParamSchema,
  wbsProjectIdParamSchema,
  wbsSearchSchema,
  wbsSortOrderChangeSchema,
  wbsStatusChangeSchema,
  wbsUpdateSchema,
} from '../schemas/wbs.schema.js';
import { wbsService } from '../services/wbs.service.js';
import type {
  WbsCreateRequest,
  WbsSearchQuery,
  WbsStatus,
  WbsUpdateRequest,
} from '../types/wbs.types.js';

interface IdParams {
  id: string;
}

interface ProjectIdParams {
  projectId: string;
}

interface ParentIdParams {
  parentId: string;
}

interface StatusQuery {
  status: WbsStatus;
}

interface SortOrderQuery {
  sortOrder: number;
}

function getContext(request: FastifyRequest) {
  const accessToken = request.backendAccessToken;

  if (!accessToken) {
    return null;
  }

  return {
    accessToken,
    ...(request.backendAuthContext
      ? {
          authContext:
            request.backendAuthContext as BackendApiAuthContext,
        }
      : {}),
  };
}

function sendBackendError(reply: FastifyReply, error: unknown) {
  if (error instanceof BackendApiError) {
    return reply.status(error.statusCode).send({
      success: false,
      code: error.code,
      message: error.message,
    });
  }

  reply.log.error(error);

  return reply.status(500).send({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: '서버 내부 오류가 발생했습니다.',
  });
}

function sendUnauthorized(reply: FastifyReply) {
  return reply.status(401).send({
    success: false,
    code: 'UNAUTHORIZED',
    message: '인증이 필요합니다.',
  });
}

export default async function wbsRoutes(app: FastifyInstance) {
  app.post<{ Params: ProjectIdParams; Body: WbsCreateRequest }>(
    '/projects/:projectId/wbs',
    {
      preHandler: requireSession,
      schema: wbsCreateSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.create(
          context,
          Number(request.params.projectId),
          request.body,
        );

        return reply.status(201).send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{ Params: IdParams }>(
    '/wbs/:id',
    {
      preHandler: requireSession,
      schema: wbsIdParamSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.findById(
          context,
          Number(request.params.id),
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{ Querystring: WbsSearchQuery }>(
    '/wbs',
    {
      preHandler: requireSession,
      schema: wbsSearchSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.search(context, request.query);

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{ Params: ProjectIdParams }>(
    '/projects/:projectId/wbs',
    {
      preHandler: requireSession,
      schema: wbsProjectIdParamSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.findByProjectId(
          context,
          Number(request.params.projectId),
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{ Params: ProjectIdParams }>(
    '/projects/:projectId/wbs/root',
    {
      preHandler: requireSession,
      schema: wbsProjectIdParamSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.findRootWbs(
          context,
          Number(request.params.projectId),
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{ Params: ParentIdParams }>(
    '/wbs/:parentId/children',
    {
      preHandler: requireSession,
      schema: wbsParentIdParamSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.findChildren(
          context,
          Number(request.params.parentId),
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{ Params: ProjectIdParams }>(
    '/projects/:projectId/wbs/tree',
    {
      preHandler: requireSession,
      schema: wbsProjectIdParamSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.findTree(
          context,
          Number(request.params.projectId),
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.put<{ Params: IdParams; Body: WbsUpdateRequest }>(
    '/wbs/:id',
    {
      preHandler: requireSession,
      schema: wbsUpdateSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.update(
          context,
          Number(request.params.id),
          request.body,
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.patch<{ Params: IdParams; Querystring: StatusQuery }>(
    '/wbs/:id/status',
    {
      preHandler: requireSession,
      schema: wbsStatusChangeSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.changeStatus(
          context,
          Number(request.params.id),
          request.query.status,
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.patch<{ Params: IdParams; Querystring: SortOrderQuery }>(
    '/wbs/:id/sort-order',
    {
      preHandler: requireSession,
      schema: wbsSortOrderChangeSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await wbsService.changeSortOrder(
          context,
          Number(request.params.id),
          request.query.sortOrder,
        );

        return reply.send({ success: true, code: 'SUCCESS', data });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.delete<{ Params: IdParams }>(
    '/wbs/:id',
    {
      preHandler: requireSession,
      schema: wbsIdParamSchema,
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        await wbsService.delete(
          context,
          Number(request.params.id),
        );

        return reply.status(204).send();
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );
}

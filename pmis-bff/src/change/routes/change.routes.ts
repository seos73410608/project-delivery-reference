
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  changeApprovalBodySchema,
  changeCreateBodySchema,
  changeIdParamsSchema,
  changeSearchQuerySchema,
  changeStatusUpdateBodySchema,
  changeUpdateBodySchema,
  projectIdParamsSchema,
} from "../schemas/change.schema.js";

import { changeService } from "../services/change.service.js";

import type {
  ChangeApprovalRequest,
  ChangeCreateRequest,
  ChangeSearchQuery,
  ChangeStatusUpdateRequest,
  ChangeUpdateRequest,
} from "../types/change.types.js";

interface IdParams {
  id: string;
}

interface ProjectIdParams {
  projectId: string;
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
    code: "INTERNAL_SERVER_ERROR",
    message: "서버 내부 오류가 발생했습니다.",
  });
}

function sendUnauthorized(reply: FastifyReply) {
  return reply.status(401).send({
    success: false,
    code: "UNAUTHORIZED",
    message: "인증이 필요합니다.",
  });
}

export default async function changeRoutes(
  app: FastifyInstance,
) {
  /**
   * Change 생성
   * POST /api/projects/:projectId/changes
   */
  app.post<{
    Params: ProjectIdParams;
    Body: ChangeCreateRequest;
  }>(
    "/projects/:projectId/changes",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        body: changeCreateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await changeService.create(
          context.accessToken,
          Number(request.params.projectId),
          request.body,
          context.authContext,
        );

        return reply.status(201).send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Change 조건 검색
   * GET /api/changes
   */
  app.get<{
    Querystring: ChangeSearchQuery;
  }>(
    "/changes",
    {
      preHandler: requireSession,
      schema: {
        querystring: changeSearchQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await changeService.search(
          context.accessToken,
          request.query,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * 프로젝트별 Change 검색
   * GET /api/projects/:projectId/changes
   */
  app.get<{
    Params: ProjectIdParams;
    Querystring: ChangeSearchQuery;
  }>(
    "/projects/:projectId/changes",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        querystring: changeSearchQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await changeService.getByProjectId(
          context.accessToken,
          Number(request.params.projectId),
          request.query,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Change 단건 조회
   * GET /api/changes/:id
   */
  app.get<{
    Params: IdParams;
  }>(
    "/changes/:id",
    {
      preHandler: requireSession,
      schema: {
        params: changeIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await changeService.getById(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Change 수정
   * PUT /api/changes/:id
   */
  app.put<{
    Params: IdParams;
    Body: ChangeUpdateRequest;
  }>(
    "/changes/:id",
    {
      preHandler: requireSession,
      schema: {
        params: changeIdParamsSchema,
        body: changeUpdateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await changeService.update(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Change 상태 변경
   * PATCH /api/changes/:id/status
   */
  app.patch<{
    Params: IdParams;
    Body: ChangeStatusUpdateRequest;
  }>(
    "/changes/:id/status",
    {
      preHandler: requireSession,
      schema: {
        params: changeIdParamsSchema,
        body: changeStatusUpdateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await changeService.changeStatus(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Change 승인 / 반려
   * PATCH /api/changes/:id/approval
   */
  app.patch<{
    Params: IdParams;
    Body: ChangeApprovalRequest;
  }>(
    "/changes/:id/approval",
    {
      preHandler: requireSession,
      schema: {
        params: changeIdParamsSchema,
        body: changeApprovalBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await changeService.updateApproval(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Change 삭제
   * DELETE /api/changes/:id
   */
  app.delete<{
    Params: IdParams;
  }>(
    "/changes/:id",
    {
      preHandler: requireSession,
      schema: {
        params: changeIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        await changeService.delete(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        );

        return reply.status(204).send();
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );
}

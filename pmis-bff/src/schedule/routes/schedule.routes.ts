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
  scheduleCalendarSchema,
  scheduleCreateSchema,
  scheduleIdParamSchema,
  schedulePeriodSearchSchema,
  scheduleProjectIdParamSchema,
  scheduleSearchSchema,
  scheduleSortOrderChangeSchema,
  scheduleStatusChangeSchema,
  scheduleUpdateSchema,
  scheduleWbsIdParamSchema,
} from '../schemas/schedule.schema.js';

import { scheduleService } from '../services/schedule.service.js';

import type {
  ScheduleCalendarQuery,
  ScheduleCreateRequest,
  SchedulePeriodSearchQuery,
  ScheduleSearchQuery,
  ScheduleStatus,
  ScheduleUpdateRequest,
} from '../types/schedule.types.js';

interface IdParams {
  id: string;
}

interface ProjectIdParams {
  projectId: string;
}

interface WbsIdParams {
  wbsId: string;
}

interface StatusQuery {
  status: ScheduleStatus;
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

export default async function scheduleRoutes(
  app: FastifyInstance,
) {
  /**
   * Schedule 생성
   * POST /api/projects/:projectId/schedules
   */
  app.post<{
    Params: ProjectIdParams;
    Body: ScheduleCreateRequest;
  }>(
    '/projects/:projectId/schedules',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleProjectIdParamSchema,
        body: scheduleCreateSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.create(
          context.accessToken,
          Number(request.params.projectId),
          request.body,
          context.authContext,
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

  /**
   * 기간별 Schedule 검색
   * GET /api/schedules/period
   */
  app.get<{
    Querystring: SchedulePeriodSearchQuery;
  }>(
    '/schedules/period',
    {
      preHandler: requireSession,
      schema: {
        querystring: schedulePeriodSearchSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.searchByPeriod(
          context.accessToken,
          request.query,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Schedule 검색
   * GET /api/schedules
   */
  app.get<{
    Querystring: ScheduleSearchQuery;
  }>(
    '/schedules',
    {
      preHandler: requireSession,
      schema: {
        querystring: scheduleSearchSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.search(
          context.accessToken,
          request.query,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Project 일정 캘린더 조회
   * GET /api/projects/:projectId/schedules/calendar
   */
  app.get<{
    Params: ProjectIdParams;
    Querystring: ScheduleCalendarQuery;
  }>(
    '/projects/:projectId/schedules/calendar',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleProjectIdParamSchema,
        querystring: scheduleCalendarSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.getCalendar(
          context.accessToken,
          Number(request.params.projectId),
          request.query,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Project별 Schedule 목록 조회
   * GET /api/projects/:projectId/schedules
   */
  app.get<{ Params: ProjectIdParams }>(
    '/projects/:projectId/schedules',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleProjectIdParamSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.getByProjectId(
          context.accessToken,
          Number(request.params.projectId),
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * WBS별 Schedule 목록 조회
   * GET /api/wbs/:wbsId/schedules
   */
  app.get<{ Params: WbsIdParams }>(
    '/wbs/:wbsId/schedules',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleWbsIdParamSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.getByWbsId(
          context.accessToken,
          Number(request.params.wbsId),
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Schedule 단건 조회
   * GET /api/schedules/:id
   */
  app.get<{ Params: IdParams }>(
    '/schedules/:id',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleIdParamSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.getById(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Schedule 수정
   * PUT /api/schedules/:id
   */
  app.put<{
    Params: IdParams;
    Body: ScheduleUpdateRequest;
  }>(
    '/schedules/:id',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleIdParamSchema,
        body: scheduleUpdateSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.update(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Schedule 상태 변경
   * PATCH /api/schedules/:id/status
   */
  app.patch<{
    Params: IdParams;
    Querystring: StatusQuery;
  }>(
    '/schedules/:id/status',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleIdParamSchema,
        querystring: scheduleStatusChangeSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.changeStatus(
          context.accessToken,
          Number(request.params.id),
          request.query.status,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Schedule 정렬 순서 변경
   * PATCH /api/schedules/:id/sort-order
   */
  app.patch<{
    Params: IdParams;
    Querystring: SortOrderQuery;
  }>(
    '/schedules/:id/sort-order',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleIdParamSchema,
        querystring: scheduleSortOrderChangeSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await scheduleService.changeSortOrder(
          context.accessToken,
          Number(request.params.id),
          request.query.sortOrder,
          context.authContext,
        );

        return reply.send({
          success: true,
          code: 'SUCCESS',
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  /**
   * Schedule 삭제
   * DELETE /api/schedules/:id
   */
  app.delete<{ Params: IdParams }>(
    '/schedules/:id',
    {
      preHandler: requireSession,
      schema: {
        params: scheduleIdParamSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        await scheduleService.delete(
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
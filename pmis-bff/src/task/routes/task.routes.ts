
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  assigneeIdParamsSchema,
  projectIdParamsSchema,
  scheduleIdParamsSchema,
  taskCreateBodySchema,
  taskIdParamsSchema,
  taskPeriodQuerySchema,
  taskSearchQuerySchema,
  taskStatusChangeBodySchema,
  taskUpdateBodySchema,
  wbsIdParamsSchema,
} from "../schemas/task.schema.js";

import { taskService } from "../services/task.service.js";

import type {
  TaskCreateRequest,
  TaskPeriodSearchQuery,
  TaskSearchQuery,
  TaskStatusChangeRequest,
  TaskUpdateRequest,
} from "../types/task.types.js";

interface IdParams {
  id: string;
}

interface ProjectIdParams {
  projectId: string;
}

interface WbsIdParams {
  wbsId: string;
}

interface ScheduleIdParams {
  scheduleId: string;
}

interface AssigneeIdParams {
  assigneeId: string;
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

export default async function taskRoutes(
  app: FastifyInstance,
) {
  /**
   * Task 생성
   * POST /api/projects/:projectId/tasks
   */
  app.post<{
    Params: ProjectIdParams;
    Body: TaskCreateRequest;
  }>(
    "/projects/:projectId/tasks",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        body: taskCreateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.create(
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
   * 기간별 Task 검색
   * GET /api/tasks/period
   *
   * /tasks/:id보다 먼저 등록한다.
   */
  app.get<{
    Querystring: TaskPeriodSearchQuery;
  }>(
    "/tasks/period",
    {
      preHandler: requireSession,
      schema: {
        querystring: taskPeriodQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.searchByPeriod(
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
   * Task 조건 검색
   * GET /api/tasks
   */
  app.get<{
    Querystring: TaskSearchQuery;
  }>(
    "/tasks",
    {
      preHandler: requireSession,
      schema: {
        querystring: taskSearchQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.search(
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
   * Project별 Task 목록 조회
   * GET /api/projects/:projectId/tasks
   */
  app.get<{
    Params: ProjectIdParams;
  }>(
    "/projects/:projectId/tasks",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.getByProjectId(
          context.accessToken,
          Number(request.params.projectId),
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
   * WBS별 Task 목록 조회
   * GET /api/wbs/:wbsId/tasks
   */
  app.get<{
    Params: WbsIdParams;
  }>(
    "/wbs/:wbsId/tasks",
    {
      preHandler: requireSession,
      schema: {
        params: wbsIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.getByWbsId(
          context.accessToken,
          Number(request.params.wbsId),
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
   * Schedule별 Task 목록 조회
   * GET /api/schedules/:scheduleId/tasks
   */
  app.get<{
    Params: ScheduleIdParams;
  }>(
    "/schedules/:scheduleId/tasks",
    {
      preHandler: requireSession,
      schema: {
        params: scheduleIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.getByScheduleId(
          context.accessToken,
          Number(request.params.scheduleId),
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
   * 담당자별 Task 목록 조회
   * GET /api/users/:assigneeId/tasks
   */
  app.get<{
    Params: AssigneeIdParams;
  }>(
    "/users/:assigneeId/tasks",
    {
      preHandler: requireSession,
      schema: {
        params: assigneeIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.getByAssigneeId(
          context.accessToken,
          Number(request.params.assigneeId),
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
   * Task 단건 조회
   * GET /api/tasks/:id
   */
  app.get<{
    Params: IdParams;
  }>(
    "/tasks/:id",
    {
      preHandler: requireSession,
      schema: {
        params: taskIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.getById(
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
   * Task 수정
   * PUT /api/tasks/:id
   */
  app.put<{
    Params: IdParams;
    Body: TaskUpdateRequest;
  }>(
    "/tasks/:id",
    {
      preHandler: requireSession,
      schema: {
        params: taskIdParamsSchema,
        body: taskUpdateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.update(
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
   * Task 상태 변경
   * PATCH /api/tasks/:id/status
   *
   * Backend는 Request Body의 status를 사용한다.
   */
  app.patch<{
    Params: IdParams;
    Body: TaskStatusChangeRequest;
  }>(
    "/tasks/:id/status",
    {
      preHandler: requireSession,
      schema: {
        params: taskIdParamsSchema,
        body: taskStatusChangeBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await taskService.changeStatus(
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
   * Task 삭제
   * DELETE /api/tasks/:id
   */
  app.delete<{
    Params: IdParams;
  }>(
    "/tasks/:id",
    {
      preHandler: requireSession,
      schema: {
        params: taskIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        await taskService.delete(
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

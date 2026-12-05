import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  issueCreateBodySchema,
  issueIdParamsSchema,
  issueSearchQuerySchema,
  issueStatusUpdateBodySchema,
  issueUpdateBodySchema,
  projectIdParamsSchema,
} from "../schemas/issue.schema.js";

import { issueService } from "../services/issue.service.js";

import type {
  IssueCreateRequest,
  IssueSearchQuery,
  IssueStatusUpdateRequest,
  IssueUpdateRequest,
} from "../types/issue.types.js";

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

export default async function issueRoutes(
  app: FastifyInstance,
) {
  /**
   * Issue 생성
   * POST /api/projects/:projectId/issues
   */
  app.post<{
    Params: ProjectIdParams;
    Body: IssueCreateRequest;
  }>(
    "/projects/:projectId/issues",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        body: issueCreateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await issueService.create(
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
   * Issue 조건 검색
   * GET /api/issues
   */
  app.get<{
    Querystring: IssueSearchQuery;
  }>(
    "/issues",
    {
      preHandler: requireSession,
      schema: {
        querystring: issueSearchQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await issueService.search(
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
   * 프로젝트별 Issue 목록 조회
   * GET /api/projects/:projectId/issues
   */
  app.get<{
    Params: ProjectIdParams;
  }>(
    "/projects/:projectId/issues",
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
        const data = await issueService.getByProjectId(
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
   * Issue 단건 조회
   * GET /api/issues/:id
   */
  app.get<{
    Params: IdParams;
  }>(
    "/issues/:id",
    {
      preHandler: requireSession,
      schema: {
        params: issueIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await issueService.getById(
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
   * Issue 수정
   * PUT /api/issues/:id
   */
  app.put<{
    Params: IdParams;
    Body: IssueUpdateRequest;
  }>(
    "/issues/:id",
    {
      preHandler: requireSession,
      schema: {
        params: issueIdParamsSchema,
        body: issueUpdateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await issueService.update(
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
   * Issue 상태 변경
   * PATCH /api/issues/:id/status
   *
   * Backend는 Request Body의 status를 사용한다.
   */
  app.patch<{
    Params: IdParams;
    Body: IssueStatusUpdateRequest;
  }>(
    "/issues/:id/status",
    {
      preHandler: requireSession,
      schema: {
        params: issueIdParamsSchema,
        body: issueStatusUpdateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await issueService.changeStatus(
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
   * Issue 삭제
   * DELETE /api/issues/:id
   */
  app.delete<{
    Params: IdParams;
  }>(
    "/issues/:id",
    {
      preHandler: requireSession,
      schema: {
        params: issueIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        await issueService.delete(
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
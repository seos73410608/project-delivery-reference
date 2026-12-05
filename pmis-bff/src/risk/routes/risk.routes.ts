
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  projectIdParamsSchema,
  riskCreateBodySchema,
  riskIdParamsSchema,
  riskSearchQuerySchema,
  riskStatusUpdateBodySchema,
  riskUpdateBodySchema,
} from "../schemas/risk.schema.js";

import { riskService } from "../services/risk.service.js";

import type {
  RiskCreateRequest,
  RiskSearchQuery,
  RiskStatusUpdateRequest,
  RiskUpdateRequest,
} from "../types/risk.types.js";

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

export default async function riskRoutes(
  app: FastifyInstance,
) {
  /**
   * Risk 생성
   * POST /api/projects/:projectId/risks
   */
  app.post<{
    Params: ProjectIdParams;
    Body: RiskCreateRequest;
  }>(
    "/projects/:projectId/risks",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        body: riskCreateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await riskService.create(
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
   * Risk 조건 검색
   * GET /api/risks
   */
  app.get<{
    Querystring: RiskSearchQuery;
  }>(
    "/risks",
    {
      preHandler: requireSession,
      schema: {
        querystring: riskSearchQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await riskService.search(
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
   * 프로젝트별 Risk 검색
   * GET /api/projects/:projectId/risks
   */
  app.get<{
    Params: ProjectIdParams;
    Querystring: RiskSearchQuery;
  }>(
    "/projects/:projectId/risks",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        querystring: riskSearchQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await riskService.getByProjectId(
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
   * Risk 단건 조회
   * GET /api/risks/:id
   */
  app.get<{
    Params: IdParams;
  }>(
    "/risks/:id",
    {
      preHandler: requireSession,
      schema: {
        params: riskIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await riskService.getById(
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
   * Risk 수정
   * PUT /api/risks/:id
   */
  app.put<{
    Params: IdParams;
    Body: RiskUpdateRequest;
  }>(
    "/risks/:id",
    {
      preHandler: requireSession,
      schema: {
        params: riskIdParamsSchema,
        body: riskUpdateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await riskService.update(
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
   * Risk 상태 변경
   * PATCH /api/risks/:id/status
   */
  app.patch<{
    Params: IdParams;
    Body: RiskStatusUpdateRequest;
  }>(
    "/risks/:id/status",
    {
      preHandler: requireSession,
      schema: {
        params: riskIdParamsSchema,
        body: riskStatusUpdateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await riskService.changeStatus(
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
   * Risk 삭제
   * DELETE /api/risks/:id
   */
  app.delete<{
    Params: IdParams;
  }>(
    "/risks/:id",
    {
      preHandler: requireSession,
      schema: {
        params: riskIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        await riskService.delete(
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

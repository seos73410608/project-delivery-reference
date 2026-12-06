import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  ciChangeHistoryQuerySchema,
  ciIdParamsSchema,
} from "../schemas/ci-change-history.schema.js";

import { ciChangeHistoryService } from "../services/ci-change-history.service.js";

import type {
  CiChangeHistoryQuery,
} from "../types/ci-change-history.types.js";

interface IdParams {
  id: string;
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

export default async function ciChangeHistoryRoutes(
  app: FastifyInstance,
) {
  /**
   * CI 변경 이력 조회
   * GET /api/configuration-items/:id/change-histories
   */
  app.get<{
    Params: IdParams;
    Querystring: CiChangeHistoryQuery;
  }>(
    "/configuration-items/:id/change-histories",
    {
      preHandler: requireSession,
      schema: {
        params: ciIdParamsSchema,
        querystring: ciChangeHistoryQuerySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);
      if (!context) return sendUnauthorized(reply);

      try {
        const data = await ciChangeHistoryService.getChangeHistories(
          context.accessToken,
          Number(request.params.id),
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
}


import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  createServerBodySchema,
  serverCiIdParamsSchema,
  updateServerDetailBodySchema,
} from "../schemas/server.schema.js";

import { serverService } from "../services/server.service.js";

import type {
  CreateServerRequest,
  UpdateServerDetailRequest,
} from "../types/server.types.js";

interface ServerCiIdParams {
  ciId: string;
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

function sendBackendError(
  reply: FastifyReply,
  error: unknown,
) {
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

export default async function serverRoutes(
  app: FastifyInstance,
): Promise<void> {
  // 서버 등록
  // POST /api/servers
  app.post<{ Body: CreateServerRequest }>(
    "/servers",
    {
      preHandler: requireSession,
      schema: {
        body: createServerBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await serverService.createServer(
          context.accessToken,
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

  // 서버 상세 조회
  // GET /api/configuration-items/:ciId/server-detail
  app.get<{ Params: ServerCiIdParams }>(
    "/configuration-items/:ciId/server-detail",
    {
      preHandler: requireSession,
      schema: {
        params: serverCiIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await serverService.getServerDetail(
          context.accessToken,
          request.params.ciId,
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

  // 서버 상세 수정
  // PUT /api/configuration-items/:ciId/server-detail
  app.put<{
    Params: ServerCiIdParams;
    Body: UpdateServerDetailRequest;
  }>(
    "/configuration-items/:ciId/server-detail",
    {
      preHandler: requireSession,
      schema: {
        params: serverCiIdParamsSchema,
        body: updateServerDetailBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await serverService.updateServerDetail(
          context.accessToken,
          request.params.ciId,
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
}

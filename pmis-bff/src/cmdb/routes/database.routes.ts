import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";

import { createDatabaseBodySchema } from "../schemas/database.schema.js";

import { databaseService } from "../services/database.service.js";

import type {
  CreateDatabaseRequest,
} from "../types/database.types.js";

interface DatabaseInstanceIdParams {
  instanceId: number;
}

function getAccessToken(request: FastifyRequest): string | null {
  return request.backendAccessToken;
}

function sendBackendError(
  reply: FastifyReply,
  error: unknown,
): FastifyReply {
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
    message: "요청 처리 중 오류가 발생했습니다.",
  });
}

function sendUnauthorized(reply: FastifyReply): FastifyReply {
  return reply.status(401).send({
    success: false,
    code: "UNAUTHORIZED",
    message: "인증이 필요합니다.",
  });
}

export default async function databaseRoutes(
  app: FastifyInstance,
): Promise<void> {
  // 데이터베이스 등록
  // POST /database-instances/:instanceId/databases
  app.post<{
    Params: DatabaseInstanceIdParams;
    Body: CreateDatabaseRequest;
  }>(
    "/database-instances/:instanceId/databases",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          additionalProperties: false,
          required: ["instanceId"],
          properties: {
            instanceId: {
              type: "integer",
              minimum: 1,
            },
          },
        },
        body: createDatabaseBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseService.createDatabase(
          accessToken,
          request.params.instanceId,
          request.body,
          request.backendAuthContext ?? undefined,
        );

        return reply.status(201).send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스가 등록되었습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );
}
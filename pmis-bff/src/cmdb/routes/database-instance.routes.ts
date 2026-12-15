
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  changeDatabaseInstanceStatusBodySchema,
  createDatabaseInstanceBodySchema,
  searchDatabaseInstancesQuerySchema,
  updateDatabaseInstanceBodySchema,
} from "../schemas/database-instance.schema.js";

import { databaseInstanceService } from "../services/database-instance.service.js";

import type {
  ChangeDatabaseInstanceStatusRequest,
  CreateDatabaseInstanceRequest,
  SearchDatabaseInstancesRequest,
  UpdateDatabaseInstanceRequest,
} from "../types/database-instance.types.js";

interface DatabaseInstanceSearchQuery
  extends SearchDatabaseInstancesRequest {}

interface DatabaseInstanceIdParams {
  id: number;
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

export default async function databaseInstanceRoutes(
  app: FastifyInstance,
): Promise<void> {
  // 데이터베이스 인스턴스 등록
  // POST /database-instances
  app.post<{ Body: CreateDatabaseInstanceRequest }>(
    "/database-instances",
    {
      preHandler: requireSession,
      schema: {
        body: createDatabaseInstanceBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseInstanceService.createDatabaseInstance(
          accessToken,
          request.body,
          request.backendAuthContext ?? undefined,
        );

        return reply.status(201).send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스 인스턴스가 등록되었습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // 데이터베이스 인스턴스 정보 수정
  // PUT /database-instances/:id
  app.put<{
    Params: DatabaseInstanceIdParams;
    Body: UpdateDatabaseInstanceRequest;
  }>(
    "/database-instances/:id",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          additionalProperties: false,
          required: ["id"],
          properties: {
            id: {
              type: "integer",
              minimum: 1,
            },
          },
        },
        body: updateDatabaseInstanceBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseInstanceService.updateDatabaseInstance(
          accessToken,
          request.params.id,
          request.body,
          request.backendAuthContext ?? undefined,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스 인스턴스 정보를 수정했습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // 데이터베이스 인스턴스 상태 변경
  // PATCH /database-instances/:id/status
  app.patch<{
    Params: DatabaseInstanceIdParams;
    Body: ChangeDatabaseInstanceStatusRequest;
  }>(
    "/database-instances/:id/status",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          additionalProperties: false,
          required: ["id"],
          properties: {
            id: {
              type: "integer",
              minimum: 1,
            },
          },
        },
        body: changeDatabaseInstanceStatusBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data =
          await databaseInstanceService.changeDatabaseInstanceStatus(
            accessToken,
            request.params.id,
            request.body,
            request.backendAuthContext ?? undefined,
          );

        return reply.send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스 인스턴스 상태를 변경했습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // 데이터베이스 인스턴스 검색 및 페이지 조회
  // GET /database-instances
  app.get<{ Querystring: DatabaseInstanceSearchQuery }>(
    "/database-instances",
    {
      preHandler: requireSession,
      schema: {
        querystring: searchDatabaseInstancesQuerySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseInstanceService.getDatabaseInstances(
          accessToken,
          request.query,
          request.backendAuthContext ?? undefined,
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

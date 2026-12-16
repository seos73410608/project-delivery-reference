import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  changeDatabaseStatusBodySchema,
  createDatabaseBodySchema,
  searchDatabasesQuerySchema,
  updateDatabaseBodySchema,
} from "../schemas/database.schema.js";

import { databaseService } from "../services/database.service.js";

import type {
  ChangeDatabaseStatusRequest,
  CreateDatabaseRequest,
  SearchDatabasesQuery,
  UpdateDatabaseRequest,
} from "../types/database.types.js";

interface DatabaseInstanceIdParams {
  instanceId: number;
}

interface DatabaseIdParams {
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

export default async function databaseRoutes(
  app: FastifyInstance,
): Promise<void> {
  // Database 검색
  // GET /databases
  app.get<{
    Querystring: SearchDatabasesQuery;
  }>(
    "/databases",
    {
      preHandler: requireSession,
      schema: {
        querystring: searchDatabasesQuerySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseService.searchDatabases(
          accessToken,
          request.query,
          request.backendAuthContext ?? undefined,
        );

        return reply.status(200).send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스 목록을 조회했습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // Database 단건 조회
  // GET /databases/:id
  app.get<{
    Params: DatabaseIdParams;
  }>(
    "/databases/:id",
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
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseService.findDatabaseById(
          accessToken,
          request.params.id,
          request.backendAuthContext ?? undefined,
        );

        return reply.status(200).send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스를 조회했습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // Database Instance별 Database 목록 조회
  // GET /database-instances/:instanceId/databases
  app.get<{
    Params: DatabaseInstanceIdParams;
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
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseService.findDatabasesByInstanceId(
          accessToken,
          request.params.instanceId,
          request.backendAuthContext ?? undefined,
        );

        return reply.status(200).send({
          success: true,
          code: "SUCCESS",
          message: "인스턴스별 데이터베이스 목록을 조회했습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // Database 등록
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

  // Database 수정
  // PUT /databases/:id
  app.put<{
    Params: DatabaseIdParams;
    Body: UpdateDatabaseRequest;
  }>(
    "/databases/:id",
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
        body: updateDatabaseBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseService.updateDatabase(
          accessToken,
          request.params.id,
          request.body,
          request.backendAuthContext ?? undefined,
        );

        return reply.status(200).send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스 정보를 수정했습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // Database 상태 변경
  // PATCH /databases/:id/status
  app.patch<{
    Params: DatabaseIdParams;
    Body: ChangeDatabaseStatusRequest;
  }>(
    "/databases/:id/status",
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
        body: changeDatabaseStatusBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await databaseService.changeDatabaseStatus(
          accessToken,
          request.params.id,
          request.body,
          request.backendAuthContext ?? undefined,
        );

        return reply.status(200).send({
          success: true,
          code: "SUCCESS",
          message: "데이터베이스 상태를 변경했습니다.",
          data,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );
}
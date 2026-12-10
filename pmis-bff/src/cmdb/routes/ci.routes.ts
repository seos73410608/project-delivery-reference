
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  changeCiStatusBodySchema,
  ciIdParamsSchema,
  createCiBodySchema,
  searchCiQuerySchema,
  updateCiBodySchema,
} from "../schemas/ci.schema.js";

import { ciService } from "../services/ci.service.js";

import type {
  ChangeConfigurationItemStatusRequest,
  CreateConfigurationItemRequest,
  SearchConfigurationItemsRequest,
  UpdateConfigurationItemRequest,
} from "../types/ci.types.js";

interface CiIdParams {
  id: string;
}

interface CiSearchQuery extends SearchConfigurationItemsRequest {}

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

export default async function ciRoutes(
  app: FastifyInstance,
): Promise<void> {
  // CI 등록
  // POST /configuration-items
  app.post<{ Body: CreateConfigurationItemRequest }>(
    "/configuration-items",
    {
      preHandler: requireSession,
      schema: {
        body: createCiBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciService.createConfigurationItem(
          accessToken,
          request.body,
          request.backendAuthContext ?? undefined,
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

  // CI 검색 및 페이지 조회
  // GET /configuration-items
  app.get<{ Querystring: CiSearchQuery }>(
    "/configuration-items",
    {
      preHandler: requireSession,
      schema: {
        querystring: searchCiQuerySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciService.getConfigurationItems(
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

  // CI 상세 조회
  // GET /configuration-items/:id
  app.get<{ Params: CiIdParams }>(
    "/configuration-items/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciService.getConfigurationItem(
          accessToken,
          request.params.id,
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

  // CI 수정
  // PUT /configuration-items/:id
  app.put<{
    Params: CiIdParams;
    Body: UpdateConfigurationItemRequest;
  }>(
    "/configuration-items/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciIdParamsSchema,
        body: updateCiBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciService.updateConfigurationItem(
          accessToken,
          request.params.id,
          request.body,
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

  // CI 상태 변경
  // PATCH /configuration-items/:id/status
  app.patch<{
    Params: CiIdParams;
    Body: ChangeConfigurationItemStatusRequest;
  }>(
    "/configuration-items/:id/status",
    {
      preHandler: requireSession,
      schema: {
        params: ciIdParamsSchema,
        body: changeCiStatusBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciService.changeConfigurationItemStatus(
          accessToken,
          request.params.id,
          request.body,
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

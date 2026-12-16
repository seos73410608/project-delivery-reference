
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  createNetworkBodySchema,
  networkCiIdParamsSchema,
  updateNetworkDetailBodySchema,
} from "../schemas/network.schema.js";

import { networkService } from "../services/network.service.js";

import type {
  CreateNetworkRequest,
  UpdateNetworkDetailRequest,
} from "../types/network.types.js";

interface NetworkCiIdParams {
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

export default async function networkRoutes(
  app: FastifyInstance,
): Promise<void> {
  // 네트워크 등록
  // POST /api/networks
  app.post<{ Body: CreateNetworkRequest }>(
    "/networks",
    {
      preHandler: requireSession,
      schema: {
        body: createNetworkBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await networkService.createNetwork(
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

  // 네트워크 상세 조회
  // GET /api/configuration-items/:ciId/network-detail
  app.get<{ Params: NetworkCiIdParams }>(
    "/configuration-items/:ciId/network-detail",
    {
      preHandler: requireSession,
      schema: {
        params: networkCiIdParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await networkService.getNetworkDetail(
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

  // 네트워크 상세 수정
  // PUT /api/configuration-items/:ciId/network-detail
  app.put<{
    Params: NetworkCiIdParams;
    Body: UpdateNetworkDetailRequest;
  }>(
    "/configuration-items/:ciId/network-detail",
    {
      preHandler: requireSession,
      schema: {
        params: networkCiIdParamsSchema,
        body: updateNetworkDetailBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await networkService.updateNetworkDetail(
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

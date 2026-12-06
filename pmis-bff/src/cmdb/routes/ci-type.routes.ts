import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  ciTypeAttributeParamsSchema,
  ciTypeIdParamsSchema,
  createCiTypeBodySchema,
  updateCiTypeBodySchema,
} from "../schemas/ci-type.schema.js";

import { ciTypeService } from "../services/ci-type.service.js";

import type {
  CreateCiTypeRequest,
  UpdateCiTypeRequest,
} from "../types/ci-type.types.js";

interface CiTypeIdParams {
  id: string;
}

interface CiTypeAttributeParams {
  ciTypeId: string;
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

export default async function ciTypeRoutes(
  app: FastifyInstance,
): Promise<void> {
  // CI Type 등록
  // POST /api/ci-types
  app.post<{ Body: CreateCiTypeRequest }>(
    "/ci-types",
    {
      preHandler: requireSession,
      schema: {
        body: createCiTypeBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciTypeService.createCiType(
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

  // CI Type 전체 조회
  // GET /api/ci-types
  app.get(
    "/ci-types",
    {
      preHandler: requireSession,
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciTypeService.getCiTypes(
          accessToken,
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

  // CI Type 상세 조회
  // GET /api/ci-types/:id
  app.get<{ Params: CiTypeIdParams }>(
    "/ci-types/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciTypeIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciTypeService.getCiType(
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

  // CI Type 적용 속성 정의 조회
  // GET /api/ci-types/:ciTypeId/attribute-definitions
  app.get<{ Params: CiTypeAttributeParams }>(
    "/ci-types/:ciTypeId/attribute-definitions",
    {
      preHandler: requireSession,
      schema: {
        params: ciTypeAttributeParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciTypeService.getAttributeDefinitions(
          accessToken,
          request.params.ciTypeId,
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

  // CI Type 수정
  // PUT /api/ci-types/:id
  app.put<{
    Params: CiTypeIdParams;
    Body: UpdateCiTypeRequest;
  }>(
    "/ci-types/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciTypeIdParamsSchema,
        body: updateCiTypeBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciTypeService.updateCiType(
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

  // CI Type 활성화
  // PATCH /api/ci-types/:id/enable
  app.patch<{ Params: CiTypeIdParams }>(
    "/ci-types/:id/enable",
    {
      preHandler: requireSession,
      schema: {
        params: ciTypeIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciTypeService.enableCiType(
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

  // CI Type 비활성화
  // PATCH /api/ci-types/:id/disable
  app.patch<{ Params: CiTypeIdParams }>(
    "/ci-types/:id/disable",
    {
      preHandler: requireSession,
      schema: {
        params: ciTypeIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        await ciTypeService.disableCiType(
          accessToken,
          request.params.id,
          request.backendAuthContext ?? undefined,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data: null,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // CI Type 삭제
  // DELETE /api/ci-types/:id
  app.delete<{ Params: CiTypeIdParams }>(
    "/ci-types/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciTypeIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        await ciTypeService.deleteCiType(
          accessToken,
          request.params.id,
          request.backendAuthContext ?? undefined,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data: null,
        });
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );
}
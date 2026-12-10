
import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  ciRelationshipCiIdParamsSchema,
  ciRelationshipIdParamsSchema,
  createCiRelationshipBodySchema,
  createCiRelationshipTypeBodySchema,
  deactivateCiRelationshipBodySchema,
  getCiRelationshipsQuerySchema,
  updateCiRelationshipBodySchema,
  updateCiRelationshipTypeBodySchema,
} from "../schemas/ci-relationship.schema.js";

import { ciRelationshipService } from "../services/ci-relationship.service.js";

import type {
  CreateCiRelationshipRequest,
  CreateCiRelationshipTypeRequest,
  DeactivateCiRelationshipRequest,
  GetCiRelationshipsQuery,
  UpdateCiRelationshipRequest,
  UpdateCiRelationshipTypeRequest,
} from "../types/ci-relationship.types.js";

interface CiRelationshipCiIdParams {
  ciId: string;
}

interface CiRelationshipIdParams {
  id: string;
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

export default async function ciRelationshipRoutes(
  app: FastifyInstance,
): Promise<void> {
  // CI 관계 등록
  // POST /api/configuration-items/:ciId/relationships
  app.post<{
    Params: CiRelationshipCiIdParams;
    Body: CreateCiRelationshipRequest;
  }>(
    "/configuration-items/:ciId/relationships",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipCiIdParamsSchema,
        body: createCiRelationshipBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.createCiRelationship(
          accessToken,
          request.params.ciId,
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

  // CI 관계 목록 조회
  // GET /api/configuration-items/:ciId/relationships
  app.get<{
    Params: CiRelationshipCiIdParams;
    Querystring: GetCiRelationshipsQuery;
  }>(
    "/configuration-items/:ciId/relationships",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipCiIdParamsSchema,
        querystring: getCiRelationshipsQuerySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.getCiRelationships(
          accessToken,
          request.params.ciId,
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

  // CI 관계 상세 조회
  // GET /api/ci-relationships/:id
  app.get<{ Params: CiRelationshipIdParams }>(
    "/ci-relationships/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.getCiRelationship(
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

  // CI 관계 설명 수정
  // PUT /api/ci-relationships/:id
  app.put<{
    Params: CiRelationshipIdParams;
    Body: UpdateCiRelationshipRequest;
  }>(
    "/ci-relationships/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipIdParamsSchema,
        body: updateCiRelationshipBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.updateCiRelationship(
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

  // CI 관계 비활성화
  // PATCH /api/ci-relationships/:id/deactivate
  app.patch<{
    Params: CiRelationshipIdParams;
    Body: DeactivateCiRelationshipRequest;
  }>(
    "/ci-relationships/:id/deactivate",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipIdParamsSchema,
        body: deactivateCiRelationshipBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.deactivateCiRelationship(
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

  // 활성 CI 관계 유형 조회
  // GET /api/ci-relationship-types
  app.get(
    "/ci-relationship-types",
    {
      preHandler: requireSession,
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.getEnabledRelationshipTypes(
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

  // 비활성 유형을 포함한 전체 CI 관계 유형 조회
  // GET /api/ci-relationship-types/all
  app.get(
    "/ci-relationship-types/all",
    {
      preHandler: requireSession,
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.getAllRelationshipTypes(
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

  // CI 관계 유형 생성
  // POST /api/ci-relationship-types
  app.post<{
    Body: CreateCiRelationshipTypeRequest;
  }>(
    "/ci-relationship-types",
    {
      preHandler: requireSession,
      schema: {
        body: createCiRelationshipTypeBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.createRelationshipType(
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

  // CI 관계 유형 수정
  // PUT /api/ci-relationship-types/:id
  app.put<{
    Params: CiRelationshipIdParams;
    Body: UpdateCiRelationshipTypeRequest;
  }>(
    "/ci-relationship-types/:id",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipIdParamsSchema,
        body: updateCiRelationshipTypeBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.updateRelationshipType(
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

  // CI 관계 유형 활성화
  // PATCH /api/ci-relationship-types/:id/enable
  app.patch<{ Params: CiRelationshipIdParams }>(
    "/ci-relationship-types/:id/enable",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.enableRelationshipType(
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

  // CI 관계 유형 비활성화
  // PATCH /api/ci-relationship-types/:id/disable
  app.patch<{ Params: CiRelationshipIdParams }>(
    "/ci-relationship-types/:id/disable",
    {
      preHandler: requireSession,
      schema: {
        params: ciRelationshipIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await ciRelationshipService.disableRelationshipType(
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
}

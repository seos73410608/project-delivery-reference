import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";
import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";
import { operationParticipantService } from "../services/operation-participant.service.js";
import {
  changeOperationParticipantPrimaryBodySchema,
  closeOperationParticipantBodySchema,
  createOperationParticipantBodySchema,
  operationParticipantIdParamsSchema,
  operationParticipantOperationIdParamsSchema,
  operationParticipantsQuerySchema,
} from "../schemas/operation-participant.schema.js";
import type {
  ChangeOperationParticipantPrimaryRequest,
  CloseOperationParticipantRequest,
  CreateOperationParticipantRequest,
  OperationParticipantsQuery,
} from "../types/operation.types.js";

interface OperationParticipantOperationIdParams {
  operationId: string;
}

interface OperationParticipantIdParams {
  operationId: string;
  participantId: string;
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

export default async function operationParticipantRoutes(
  app: FastifyInstance,
): Promise<void> {
  // 인수인계 대상 참여자 조회
  app.get<{
    Params: OperationParticipantOperationIdParams;
    Querystring: OperationParticipantsQuery;
  }>(
    "/:operationId/participants",
    {
      preHandler: requireSession,
      schema: {
        params: operationParticipantOperationIdParamsSchema,
        querystring: operationParticipantsQuerySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data =
          await operationParticipantService.findHandoverEligibleParticipants(
            accessToken,
            request.params.operationId,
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

  // 전체 참여자 이력 조회
  app.get<{
    Params: OperationParticipantOperationIdParams;
  }>(
    "/:operationId/participants/all",
    {
      preHandler: requireSession,
      schema: {
        params: operationParticipantOperationIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data =
          await operationParticipantService.findAllParticipants(
            accessToken,
            request.params.operationId,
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

  // 참여자 등록
  app.post<{
    Params: OperationParticipantOperationIdParams;
    Body: CreateOperationParticipantRequest;
  }>(
    "/:operationId/participants",
    {
      preHandler: requireSession,
      schema: {
        params: operationParticipantOperationIdParamsSchema,
        body: createOperationParticipantBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await operationParticipantService.createParticipant(
          accessToken,
          request.params.operationId,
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

  // 대표 참여자 변경
  app.patch<{
    Params: OperationParticipantIdParams;
    Body: ChangeOperationParticipantPrimaryRequest;
  }>(
    "/:operationId/participants/:participantId/primary",
    {
      preHandler: requireSession,
      schema: {
        params: operationParticipantIdParamsSchema,
        body: changeOperationParticipantPrimaryBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data =
          await operationParticipantService.changeParticipantPrimary(
            accessToken,
            request.params.operationId,
            request.params.participantId,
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

  // 참여자 종료
  app.patch<{
    Params: OperationParticipantIdParams;
    Body: CloseOperationParticipantRequest;
  }>(
    "/:operationId/participants/:participantId/close",
    {
      preHandler: requireSession,
      schema: {
        params: operationParticipantIdParamsSchema,
        body: closeOperationParticipantBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = getAccessToken(request);

      if (!accessToken) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await operationParticipantService.closeParticipant(
          accessToken,
          request.params.operationId,
          request.params.participantId,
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
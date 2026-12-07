import type { FastifyInstance } from "fastify";
import { BackendApiError } from "../../common/backend/backend-api.client.js";
import { requireSession } from "../../common/auth/require-session.js";
import { projectService } from "../services/project.service.js";
import {
  linkConfigurationItemBodySchema,
  projectConfigurationItemParamsSchema,
  projectIdParamsSchema,
} from "../schemas/project.schema.js";
import type {
  LinkConfigurationItemRequest,
  ProjectConfigurationItemResponse,
} from "../types/project-configuration-item.types.js";

interface ProjectIdParams {
  projectId: string;
}

interface ProjectConfigurationItemParams {
  projectId: string;
  ciId: string;
}

export default async function projectConfigurationItemRoutes(
  app: FastifyInstance,
): Promise<void> {
  app.get<{ Params: ProjectIdParams }>(
    "/:projectId/configuration-items",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = request.backendAccessToken;

      if (!accessToken) {
        return reply.status(401).send({
          success: false,
          code: "UNAUTHORIZED",
          message: "인증이 필요합니다.",
        });
      }

      try {
        const data: ProjectConfigurationItemResponse[] | null =
          await projectService.getProjectConfigurationItems(
            accessToken,
            request.params.projectId,
            request.backendAuthContext ?? undefined,
          );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        if (error instanceof BackendApiError) {
          return reply.status(error.statusCode).send({
            success: false,
            code: error.code,
            message: error.message,
          });
        }

        request.log.error(error);

        return reply.status(500).send({
          success: false,
          code: "INTERNAL_SERVER_ERROR",
          message: "요청 처리 중 오류가 발생했습니다.",
        });
      }
    },
  );

  app.post<{
    Params: ProjectIdParams;
    Body: LinkConfigurationItemRequest;
  }>(
    "/:projectId/configuration-items",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        body: linkConfigurationItemBodySchema,
      },
    },
    async (request, reply) => {
      const accessToken = request.backendAccessToken;

      if (!accessToken) {
        return reply.status(401).send({
          success: false,
          code: "UNAUTHORIZED",
          message: "인증이 필요합니다.",
        });
      }

      try {
        const data: ProjectConfigurationItemResponse | null =
          await projectService.linkConfigurationItem(
            accessToken,
            request.params.projectId,
            request.body,
            request.backendAuthContext ?? undefined,
          );

        return reply.status(201).send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        if (error instanceof BackendApiError) {
          return reply.status(error.statusCode).send({
            success: false,
            code: error.code,
            message: error.message,
          });
        }

        request.log.error(error);

        return reply.status(500).send({
          success: false,
          code: "INTERNAL_SERVER_ERROR",
          message: "요청 처리 중 오류가 발생했습니다.",
        });
      }
    },
  );

  app.delete<{ Params: ProjectConfigurationItemParams }>(
    "/:projectId/configuration-items/:ciId",
    {
      preHandler: requireSession,
      schema: {
        params: projectConfigurationItemParamsSchema,
      },
    },
    async (request, reply) => {
      const accessToken = request.backendAccessToken;

      if (!accessToken) {
        return reply.status(401).send({
          success: false,
          code: "UNAUTHORIZED",
          message: "인증이 필요합니다.",
        });
      }

      try {
        const data = await projectService.unlinkConfigurationItem(
          accessToken,
          request.params.projectId,
          request.params.ciId,
          request.backendAuthContext ?? undefined,
        );

        return reply.send({
          success: true,
          code: "SUCCESS",
          data,
        });
      } catch (error) {
        if (error instanceof BackendApiError) {
          return reply.status(error.statusCode).send({
            success: false,
            code: error.code,
            message: error.message,
          });
        }

        request.log.error(error);

        return reply.status(500).send({
          success: false,
          code: "INTERNAL_SERVER_ERROR",
          message: "요청 처리 중 오류가 발생했습니다.",
        });
      }
    },
  );
}

import type {
  FastifyInstance,
  FastifyReply,
  FastifyRequest,
} from "fastify";

import { BackendApiError } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";
import { requireSession } from "../../common/auth/require-session.js";

import {
  createEvidenceOcrJobBodySchema,
  evidenceCreateBodySchema,
  evidenceRequirementCreateBodySchema,
  evidenceRequirementSearchQuerySchema,
  evidenceRequirementUpdateBodySchema,
  evidenceSearchQuerySchema,
  evidenceUpdateBodySchema,
  evidenceVerificationBodySchema,
  evidenceVersionCreateBodySchema,
  evidenceVersionDeleteBodySchema,
  evidenceVersionParamsSchema,
  idParamsSchema,
  inspectionCreateBodySchema,
  inspectionIdParamsSchema,
  inspectionItemCreateBodySchema,
  inspectionItemIdParamsSchema,
  inspectionItemResultUpdateBodySchema,
  inspectionItemUpdateBodySchema,
  inspectionSearchStatusParamsSchema,
  inspectionStatusUpdateBodySchema,
  inspectionUpdateBodySchema,
  ocrJobIdParamsSchema,
  projectIdParamsSchema,
  requirementIdParamsSchema,
  runtimeOcrJobCreateBodySchema,
} from "../schemas/evidence.schema.js";

import { evidenceService } from "../services/evidence.service.js";

import type {
  CreateEvidenceOcrJobRequest,
  EvidenceCreateRequest,
  EvidenceRequirementCreateRequest,
  EvidenceRequirementSearchQuery,
  EvidenceRequirementUpdateRequest,
  EvidenceSearchQuery,
  EvidenceUpdateRequest,
  EvidenceVerificationRequest,
  EvidenceVersionCreateRequest,
  EvidenceVersionDeleteRequest,
  InspectionCreateRequest,
  InspectionItemCreateRequest,
  InspectionItemResultUpdateRequest,
  InspectionItemUpdateRequest,
  InspectionStatusUpdateRequest,
  InspectionUpdateRequest,
  RuntimeOcrJobRequest,
} from "../types/evidence.types.js";

interface IdParams {
  id: string;
}

interface ProjectIdParams {
  projectId: string;
}

interface RequirementIdParams {
  requirementId: string;
}

interface InspectionIdParams {
  inspectionId: string;
}

interface InspectionItemIdParams {
  itemId: string;
}

interface EvidenceVersionParams {
  id: string;
  versionNumber: string;
}

interface OcrJobIdParams {
  ocrJobId: string;
}

interface EvidenceProjectWbsParams {
  projectId: string;
  wbsId: string;
}

interface EvidenceOcrParams {
  evidenceId: string;
}

interface RuntimeExecutionParams {
  executionUuid: string;
}

interface RuntimeFileParams {
  fileId: string;
}

interface RuntimeOcrParams {
  ocrRequestId: string;
}

interface InspectionStatusParams {
  projectId: string;
  status: string;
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

function sendSuccess(
  reply: FastifyReply,
  data: unknown,
  statusCode = 200,
) {
  return reply.status(statusCode).send({
    success: true,
    code: "SUCCESS",
    data,
  });
}

async function runData(
  request: FastifyRequest,
  reply: FastifyReply,
  action: (context: {
    accessToken: string;
    authContext?: BackendApiAuthContext;
  }) => Promise<unknown>,
) {
  const context = getContext(request);

  if (!context) {
    return sendUnauthorized(reply);
  }

  try {
    const data = await action(context);
    return sendSuccess(reply, data);
  } catch (error) {
    return sendBackendError(reply, error);
  }
}

async function runCreated(
  request: FastifyRequest,
  reply: FastifyReply,
  action: (context: {
    accessToken: string;
    authContext?: BackendApiAuthContext;
  }) => Promise<unknown>,
) {
  const context = getContext(request);

  if (!context) {
    return sendUnauthorized(reply);
  }

  try {
    const data = await action(context);
    return sendSuccess(reply, data, 201);
  } catch (error) {
    return sendBackendError(reply, error);
  }
}

async function runDeleted(
  request: FastifyRequest,
  reply: FastifyReply,
  action: (context: {
    accessToken: string;
    authContext?: BackendApiAuthContext;
  }) => Promise<void>,
) {
  const context = getContext(request);

  if (!context) {
    return sendUnauthorized(reply);
  }

  try {
    await action(context);
    return reply.status(204).send();
  } catch (error) {
    return sendBackendError(reply, error);
  }
}

type MultipartResult =
  | {
      success: true;
      formData: FormData;
    }
  | {
      success: false;
      message: string;
    };

async function readMultipart(
  request: FastifyRequest,
  allowedFields: string[],
): Promise<MultipartResult> {
  const formData = new FormData();
  const receivedFields = new Set<string>();
  let receivedFile = false;

  try {
    for await (const part of request.parts()) {
      if (part.type === "file") {
        if (part.fieldname !== "file") {
          return {
            success: false,
            message: "파일 필드명은 file이어야 합니다.",
          };
        }

        if (receivedFile) {
          return {
            success: false,
            message: "파일은 하나만 업로드할 수 있습니다.",
          };
        }

        receivedFile = true;

        const buffer = await part.toBuffer();

        if (buffer.length === 0) {
          return {
            success: false,
            message: "빈 파일은 업로드할 수 없습니다.",
          };
        }

        const blob = new Blob(
          [new Uint8Array(buffer)],
          {
            type: part.mimetype || "application/octet-stream",
          },
        );

        formData.append(
          "file",
          blob,
          part.filename || "upload",
        );

        continue;
      }

      if (!allowedFields.includes(part.fieldname)) {
        return {
          success: false,
          message: `허용되지 않은 multipart 필드입니다: ${part.fieldname}`,
        };
      }

      if (receivedFields.has(part.fieldname)) {
        return {
          success: false,
          message: `중복된 multipart 필드입니다: ${part.fieldname}`,
        };
      }

      receivedFields.add(part.fieldname);

      if (typeof part.value !== "string") {
        return {
          success: false,
          message: `문자열 필드가 필요합니다: ${part.fieldname}`,
        };
      }

      formData.append(part.fieldname, part.value);
    }
  } catch {
    return {
      success: false,
      message: "Multipart 요청을 읽을 수 없습니다.",
    };
  }

  if (!receivedFile) {
    return {
      success: false,
      message: "업로드할 파일이 필요합니다.",
    };
  }

  return {
    success: true,
    formData,
  };
}

function sendMultipartError(
  reply: FastifyReply,
  message: string,
) {
  return reply.status(400).send({
    success: false,
    code: "INVALID_MULTIPART_REQUEST",
    message,
  });
}

export default async function evidenceRoutes(
  app: FastifyInstance,
) {
  // ---------------------------------------------------------------------------
  // Evidence
  // ---------------------------------------------------------------------------

  app.get<{
    Params: EvidenceProjectWbsParams;
  }>(
    "/projects/:projectId/wbs/:wbsId/evidence",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["projectId", "wbsId"],
          additionalProperties: false,
          properties: {
            projectId: { type: "integer", minimum: 1 },
            wbsId: { type: "integer", minimum: 1 },
          },
        },
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getByProjectAndWbs(
          context.accessToken,
          Number(request.params.projectId),
          Number(request.params.wbsId),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Querystring: EvidenceSearchQuery;
  }>(
    "/evidence",
    {
      preHandler: requireSession,
      schema: {
        querystring: evidenceSearchQuerySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.search(
          context.accessToken,
          request.query,
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: IdParams;
  }>(
    "/evidence/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getById(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        ),
      ),
  );

  app.post<{
    Params: RequirementIdParams;
    Body: EvidenceCreateRequest;
  }>(
    "/evidence-requirements/:requirementId/evidence",
    {
      preHandler: requireSession,
      schema: {
        params: requirementIdParamsSchema,
        body: evidenceCreateBodySchema,
      },
    },
    async (request, reply) =>
      runCreated(request, reply, (context) =>
        evidenceService.create(
          context.accessToken,
          Number(request.params.requirementId),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.put<{
    Params: IdParams;
    Body: EvidenceUpdateRequest;
  }>(
    "/evidence/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
        body: evidenceUpdateBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.update(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.delete<{
    Params: IdParams;
  }>(
    "/evidence/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
      },
    },
    async (request, reply) =>
      runDeleted(request, reply, (context) =>
        evidenceService.delete(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        ),
      ),
  );

  app.patch<{
    Params: IdParams;
    Body: EvidenceVerificationRequest;
  }>(
    "/evidence/:id/verification",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
        body: evidenceVerificationBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.verify(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        ),
      ),
  );

  // ---------------------------------------------------------------------------
  // Evidence Version
  // ---------------------------------------------------------------------------

  app.post<{
    Params: IdParams;
    Body: EvidenceVersionCreateRequest;
  }>(
    "/evidence/:id/versions",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
        body: evidenceVersionCreateBodySchema,
      },
    },
    async (request, reply) =>
      runCreated(request, reply, (context) =>
        evidenceService.createVersion(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.post<{
    Params: IdParams;
  }>(
    "/evidence/:id/versions/upload",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      const multipart = await readMultipart(
        request,
        ["evidenceType", "title", "description"],
      );

      if (!multipart.success) {
        return sendMultipartError(reply, multipart.message);
      }

      const evidenceType = multipart.formData.get("evidenceType");
      const title = multipart.formData.get("title");
      const description = multipart.formData.get("description");

      const validTypes = [
        "DOCUMENT",
        "IMAGE",
        "SCREENSHOT",
        "LOG",
        "CONFIGURATION",
        "REPORT",
        "TEST_RESULT",
        "OTHER",
      ];

      if (
        typeof evidenceType !== "string" ||
        !validTypes.includes(evidenceType) ||
        typeof title !== "string" ||
        title.trim().length === 0 ||
        title.length > 200 ||
        (description !== null && typeof description !== "string")
      ) {
        return sendMultipartError(
          reply,
          "evidenceType, title 또는 description 값이 올바르지 않습니다.",
        );
      }

      try {
        const data = await evidenceService.uploadVersion(
          context.accessToken,
          Number(request.params.id),
          multipart.formData,
          context.authContext,
        );

        return sendSuccess(reply, data, 201);
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{
    Params: IdParams;
  }>(
    "/evidence/:id/versions",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getVersions(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: EvidenceVersionParams;
  }>(
    "/evidence/:id/versions/:versionNumber",
    {
      preHandler: requireSession,
      schema: {
        params: evidenceVersionParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getVersion(
          context.accessToken,
          Number(request.params.id),
          Number(request.params.versionNumber),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: EvidenceVersionParams;
  }>(
    "/evidence/:id/versions/:versionNumber/file/metadata",
    {
      preHandler: requireSession,
      schema: {
        params: evidenceVersionParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getVersionFileMetadata(
          context.accessToken,
          Number(request.params.id),
          Number(request.params.versionNumber),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: EvidenceVersionParams;
  }>(
    "/evidence/:id/versions/:versionNumber/file",
    {
      preHandler: requireSession,
      schema: {
        params: evidenceVersionParamsSchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const result = await evidenceService.downloadVersionFile(
          context.accessToken,
          Number(request.params.id),
          Number(request.params.versionNumber),
          context.authContext,
        );

        if (!result) {
          return reply.status(404).send({
            success: false,
            code: "FILE_NOT_FOUND",
            message: "파일을 찾을 수 없습니다.",
          });
        }

        reply.header(
          "Content-Type",
          result.contentType || "application/octet-stream",
        );

        if (result.contentDisposition) {
          reply.header(
            "Content-Disposition",
            result.contentDisposition,
          );
        }

        if (result.contentLength !== null) {
          reply.header(
            "Content-Length",
            String(result.contentLength),
          );
        }

        return reply.send(Buffer.from(result.body));
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{
    Params: EvidenceVersionParams;
  }>(
    "/evidence/:id/versions/:versionNumber/verification-history",
    {
      preHandler: requireSession,
      schema: {
        params: evidenceVersionParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getVerificationHistory(
          context.accessToken,
          Number(request.params.id),
          Number(request.params.versionNumber),
          context.authContext,
        ),
      ),
  );

  app.delete<{
    Params: EvidenceVersionParams;
    Body: EvidenceVersionDeleteRequest;
  }>(
    "/evidence/:id/versions/:versionNumber",
    {
      preHandler: requireSession,
      schema: {
        params: evidenceVersionParamsSchema,
        body: evidenceVersionDeleteBodySchema,
      },
    },
    async (request, reply) =>
      runDeleted(request, reply, (context) =>
        evidenceService.deleteVersion(
          context.accessToken,
          Number(request.params.id),
          Number(request.params.versionNumber),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.patch<{
    Params: EvidenceVersionParams;
    Body: EvidenceVerificationRequest;
  }>(
    "/evidence/:id/versions/:versionNumber/verification",
    {
      preHandler: requireSession,
      schema: {
        params: evidenceVersionParamsSchema,
        body: evidenceVerificationBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.verifyVersion(
          context.accessToken,
          Number(request.params.id),
          Number(request.params.versionNumber),
          request.body,
          context.authContext,
        ),
      ),
  );

  // ---------------------------------------------------------------------------
  // Evidence Requirement
  // ---------------------------------------------------------------------------

  app.get<{
    Params: ProjectIdParams;
  }>(
    "/projects/:projectId/evidence-requirements",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getRequirementsByProjectId(
          context.accessToken,
          Number(request.params.projectId),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Querystring: EvidenceRequirementSearchQuery;
  }>(
    "/evidence-requirements",
    {
      preHandler: requireSession,
      schema: {
        querystring: evidenceRequirementSearchQuerySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.searchRequirements(
          context.accessToken,
          request.query,
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: IdParams;
  }>(
    "/evidence-requirements/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getRequirementById(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        ),
      ),
  );

  app.post<{
    Params: ProjectIdParams;
    Body: EvidenceRequirementCreateRequest;
  }>(
    "/projects/:projectId/evidence-requirements",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        body: evidenceRequirementCreateBodySchema,
      },
    },
    async (request, reply) =>
      runCreated(request, reply, (context) =>
        evidenceService.createRequirement(
          context.accessToken,
          Number(request.params.projectId),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.put<{
    Params: IdParams;
    Body: EvidenceRequirementUpdateRequest;
  }>(
    "/evidence-requirements/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
        body: evidenceRequirementUpdateBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.updateRequirement(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.delete<{
    Params: IdParams;
  }>(
    "/evidence-requirements/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
      },
    },
    async (request, reply) =>
      runDeleted(request, reply, (context) =>
        evidenceService.deleteRequirement(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        ),
      ),
  );

  // ---------------------------------------------------------------------------
  // Inspection
  // ---------------------------------------------------------------------------

  app.get<{
    Params: ProjectIdParams;
  }>(
    "/projects/:projectId/inspections",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getInspectionsByProjectId(
          context.accessToken,
          Number(request.params.projectId),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: InspectionStatusParams;
  }>(
    "/projects/:projectId/inspections/status/:status",
    {
      preHandler: requireSession,
      schema: {
        params: inspectionSearchStatusParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getInspectionsByStatus(
          context.accessToken,
          Number(request.params.projectId),
          request.params.status,
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: IdParams;
  }>(
    "/inspections/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getInspectionById(
          context.accessToken,
          Number(request.params.id),
          context.authContext,
        ),
      ),
  );

  app.post<{
    Params: ProjectIdParams;
    Body: InspectionCreateRequest;
  }>(
    "/projects/:projectId/inspections",
    {
      preHandler: requireSession,
      schema: {
        params: projectIdParamsSchema,
        body: inspectionCreateBodySchema,
      },
    },
    async (request, reply) =>
      runCreated(request, reply, (context) =>
        evidenceService.createInspection(
          context.accessToken,
          Number(request.params.projectId),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.put<{
    Params: IdParams;
    Body: InspectionUpdateRequest;
  }>(
    "/inspections/:id",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
        body: inspectionUpdateBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.updateInspection(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.patch<{
    Params: IdParams;
    Body: InspectionStatusUpdateRequest;
  }>(
    "/inspections/:id/status",
    {
      preHandler: requireSession,
      schema: {
        params: idParamsSchema,
        body: inspectionStatusUpdateBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.updateInspectionStatus(
          context.accessToken,
          Number(request.params.id),
          request.body,
          context.authContext,
        ),
      ),
  );

  // ---------------------------------------------------------------------------
  // Inspection Item
  // ---------------------------------------------------------------------------

  app.get<{
    Params: InspectionIdParams;
  }>(
    "/inspections/:inspectionId/items",
    {
      preHandler: requireSession,
      schema: {
        params: inspectionIdParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getInspectionItems(
          context.accessToken,
          Number(request.params.inspectionId),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: InspectionItemIdParams;
  }>(
    "/inspection-items/:itemId",
    {
      preHandler: requireSession,
      schema: {
        params: inspectionItemIdParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getInspectionItemById(
          context.accessToken,
          Number(request.params.itemId),
          context.authContext,
        ),
      ),
  );

  app.post<{
    Params: InspectionIdParams;
    Body: InspectionItemCreateRequest;
  }>(
    "/inspections/:inspectionId/items",
    {
      preHandler: requireSession,
      schema: {
        params: inspectionIdParamsSchema,
        body: inspectionItemCreateBodySchema,
      },
    },
    async (request, reply) =>
      runCreated(request, reply, (context) =>
        evidenceService.createInspectionItem(
          context.accessToken,
          Number(request.params.inspectionId),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.put<{
    Params: InspectionItemIdParams;
    Body: InspectionItemUpdateRequest;
  }>(
    "/inspection-items/:itemId",
    {
      preHandler: requireSession,
      schema: {
        params: inspectionItemIdParamsSchema,
        body: inspectionItemUpdateBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.updateInspectionItem(
          context.accessToken,
          Number(request.params.itemId),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.patch<{
    Params: InspectionItemIdParams;
    Body: InspectionItemResultUpdateRequest;
  }>(
    "/inspection-items/:itemId/result",
    {
      preHandler: requireSession,
      schema: {
        params: inspectionItemIdParamsSchema,
        body: inspectionItemResultUpdateBodySchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.updateInspectionItemResult(
          context.accessToken,
          Number(request.params.itemId),
          request.body,
          context.authContext,
        ),
      ),
  );

  // ---------------------------------------------------------------------------
  // Evidence OCR
  // ---------------------------------------------------------------------------

  app.post<{
    Params: EvidenceOcrParams;
    Body: CreateEvidenceOcrJobRequest;
  }>(
    "/evidences/:evidenceId/ocr-jobs",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["evidenceId"],
          additionalProperties: false,
          properties: {
            evidenceId: { type: "integer", minimum: 1 },
          },
        },
        body: createEvidenceOcrJobBodySchema,
      },
    },
    async (request, reply) =>
      runCreated(request, reply, (context) =>
        evidenceService.createEvidenceOcrJob(
          context.accessToken,
          Number(request.params.evidenceId),
          request.body,
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: EvidenceOcrParams;
  }>(
    "/evidences/:evidenceId/ocr-jobs",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["evidenceId"],
          additionalProperties: false,
          properties: {
            evidenceId: { type: "integer", minimum: 1 },
          },
        },
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getEvidenceOcrJobs(
          context.accessToken,
          Number(request.params.evidenceId),
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: OcrJobIdParams;
  }>(
    "/evidence-ocr-jobs/:ocrJobId",
    {
      preHandler: requireSession,
      schema: {
        params: ocrJobIdParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getEvidenceOcrJobById(
          context.accessToken,
          Number(request.params.ocrJobId),
          context.authContext,
        ),
      ),
  );

  app.post<{
    Params: OcrJobIdParams;
  }>(
    "/evidence-ocr-jobs/:ocrJobId/refresh",
    {
      preHandler: requireSession,
      schema: {
        params: ocrJobIdParamsSchema,
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.refreshEvidenceOcrJob(
          context.accessToken,
          Number(request.params.ocrJobId),
          context.authContext,
        ),
      ),
  );

  // ---------------------------------------------------------------------------
  // Runtime Files
  // ---------------------------------------------------------------------------

  app.get<{
    Params: RuntimeExecutionParams;
  }>(
    "/runtime/executions/:executionUuid/files",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["executionUuid"],
          additionalProperties: false,
          properties: {
            executionUuid: {
              type: "string",
              minLength: 1,
              maxLength: 64,
            },
          },
        },
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getRuntimeExecutionFiles(
          context.accessToken,
          request.params.executionUuid,
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: RuntimeFileParams;
  }>(
    "/runtime/files/:fileId",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["fileId"],
          additionalProperties: false,
          properties: {
            fileId: {
              type: "string",
              minLength: 1,
              maxLength: 128,
            },
          },
        },
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getRuntimeFile(
          context.accessToken,
          request.params.fileId,
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: RuntimeFileParams;
  }>(
    "/runtime/files/:fileId/content",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["fileId"],
          additionalProperties: false,
          properties: {
            fileId: {
              type: "string",
              minLength: 1,
              maxLength: 128,
            },
          },
        },
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const result =
          await evidenceService.downloadRuntimeFileContent(
            context.accessToken,
            request.params.fileId,
            context.authContext,
          );

        if (!result) {
          return reply.status(404).send({
            success: false,
            code: "FILE_NOT_FOUND",
            message: "파일을 찾을 수 없습니다.",
          });
        }

        reply.header(
          "Content-Type",
          result.contentType || "application/octet-stream",
        );

        if (result.contentDisposition) {
          reply.header(
            "Content-Disposition",
            result.contentDisposition,
          );
        }

        if (result.contentLength !== null) {
          reply.header(
            "Content-Length",
            String(result.contentLength),
          );
        }

        return reply.send(Buffer.from(result.body));
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  // ---------------------------------------------------------------------------
  // Runtime OCR
  // ---------------------------------------------------------------------------

  app.post(
    "/runtime/ocr/uploads",
    {
      preHandler: requireSession,
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      const multipart = await readMultipart(request, []);

      if (!multipart.success) {
        return sendMultipartError(reply, multipart.message);
      }

      const file = multipart.formData.get("file");

      if (!(file instanceof Blob)) {
        return sendMultipartError(reply, "업로드할 파일이 필요합니다.");
      }

      const allowedMimeTypes = [
        "image/png",
        "image/jpeg",
      ];

      if (!allowedMimeTypes.includes(file.type)) {
        return sendMultipartError(
          reply,
          "PNG 또는 JPEG 파일만 업로드할 수 있습니다.",
        );
      }

      try {
        const data = await evidenceService.uploadRuntimeOcrFile(
          context.accessToken,
          multipart.formData,
          context.authContext,
        );

        return sendSuccess(reply, data, 201);
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.post<{
    Body: RuntimeOcrJobRequest;
  }>(
    "/runtime/ocr/jobs",
    {
      preHandler: requireSession,
      schema: {
        body: runtimeOcrJobCreateBodySchema,
      },
    },
    async (request, reply) => {
      const context = getContext(request);

      if (!context) {
        return sendUnauthorized(reply);
      }

      try {
        const data = await evidenceService.createRuntimeOcrJob(
          context.accessToken,
          request.body,
          context.authContext,
        );

        return sendSuccess(reply, data, 202);
      } catch (error) {
        return sendBackendError(reply, error);
      }
    },
  );

  app.get<{
    Params: RuntimeOcrParams;
  }>(
    "/runtime/ocr/jobs/:ocrRequestId",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["ocrRequestId"],
          additionalProperties: false,
          properties: {
            ocrRequestId: {
              type: "string",
              minLength: 1,
              maxLength: 128,
            },
          },
        },
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getRuntimeOcrJobStatus(
          context.accessToken,
          request.params.ocrRequestId,
          context.authContext,
        ),
      ),
  );

  app.get<{
    Params: RuntimeOcrParams;
  }>(
    "/runtime/ocr/jobs/:ocrRequestId/result",
    {
      preHandler: requireSession,
      schema: {
        params: {
          type: "object",
          required: ["ocrRequestId"],
          additionalProperties: false,
          properties: {
            ocrRequestId: {
              type: "string",
              minLength: 1,
              maxLength: 128,
            },
          },
        },
      },
    },
    async (request, reply) =>
      runData(request, reply, (context) =>
        evidenceService.getRuntimeOcrResult(
          context.accessToken,
          request.params.ocrRequestId,
          context.authContext,
        ),
      ),
  );
}

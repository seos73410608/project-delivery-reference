import Fastify from "fastify";
import helmet from "@fastify/helmet";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import multipart from "@fastify/multipart";
import { env } from "./config/env.js";
import { createSessionStore } from "./auth/session/session-store-factory.js";
import { createAuthService } from "./auth/services/auth.service.js";
import authRoutes from "./auth/routes/auth.routes.js";
import projectRoutes from "./project/routes/project.routes.js";
import projectDetailRoutes from "./project/routes/project-detail.routes.js";
import projectOperationRoutes from "./project-operation/routes/project-operation.routes.js";
import projectOperationHandoverRoutes from "./project-operation-handover/routes/project-operation-handover.routes.js";
import operationRoutes from "./operation/routes/operation.routes.js";
import operationParticipantRoutes from "./operation/routes/operation-participant.routes.js";
import operationScopeRoutes from "./operation-scope/routes/operation-scope.routes.js";
import operationalScopeCiRoutes from "./operational-scope-ci/routes/operational-scope-ci.routes.js";
import operationalScopeRoutes from "./operational-scope/routes/operational-scope.routes.js";
import companyRoutes from "./company/routes/company.routes.js";
import organizationRoutes from "./organization/routes/organization.routes.js";
import contractRoutes from "./contract/routes/contract.routes.js";
import contractPartyRoutes from "./contract-party/routes/contract-party.routes.js";
import wbsRoutes from "./wbs/routes/wbs.routes.js";
import scheduleRoutes from "./schedule/routes/schedule.routes.js";
import taskRoutes from "./task/routes/task.routes.js";
import issueRoutes from "./issue/routes/issue.routes.js";
import riskRoutes from "./risk/routes/risk.routes.js";
import changeRoutes from "./change/routes/change.routes.js";
import evidenceRoutes from "./evidence/routes/evidence.routes.js";
import ciRoutes from "./cmdb/routes/ci.routes.js";
import ciTypeRoutes from "./cmdb/routes/ci-type.routes.js";
import ciRelationshipRoutes from "./cmdb/routes/ci-relationship.routes.js";
import ciChangeHistoryRoutes from "./cmdb/routes/ci-change-history.routes.js";
import serverRoutes from "./cmdb/routes/server.routes.js";
import networkRoutes from "./cmdb/routes/network.routes.js";
import databaseInstanceRoutes from "./cmdb/routes/database-instance.routes.js";
import databaseRoutes from "./cmdb/routes/database.routes.js";
import projectConfigurationItemRoutes from "./project/routes/project-configuration-item.routes.js";

const app = Fastify({
  logger: true,
  ajv: {
    customOptions: {
      removeAdditional: false,
    },
  },
});

app.decorateRequest("backendAccessToken", null);
app.decorateRequest("backendSessionId", null);
app.decorateRequest("backendAuthContext", null);

async function startServer(): Promise<void> {
  const sessionStoreRuntime = await createSessionStore((error) => {
    app.log.error(error, "Redis session store error");
  });

  app.decorate("sessionStore", sessionStoreRuntime.store);
  app.decorate("authService", createAuthService(sessionStoreRuntime.store));

  app.addHook("onClose", async () => {
    await sessionStoreRuntime.close();
  });

  await app.register(helmet);

  await app.register(cors, {
    origin: env.frontendOrigin,
    credentials: true,
  });

  await app.register(cookie);

  await app.register(multipart, {
    limits: {
      files: 1,
      fileSize: 50 * 1024 * 1024,
    },
  });

  await app.register(authRoutes, {
    prefix: "/api/auth",
  });

  await app.register(projectRoutes, {
    prefix: "/api/projects",
  });

  await app.register(projectDetailRoutes, {
    prefix: "/api/projects",
  });

  await app.register(projectConfigurationItemRoutes, {
    prefix: "/api/projects",
  });

  await app.register(projectOperationRoutes, {
    prefix: "/api/project-operations",
  });

  await app.register(projectOperationHandoverRoutes, {
    prefix: "/api/project-operation-handovers",
  });

  await app.register(operationRoutes, {
    prefix: "/api/operations",
  });

  await app.register(operationParticipantRoutes, {
    prefix: "/api/operations",
  });

  await app.register(operationScopeRoutes, {
    prefix: "/api/operation-scopes",
  });

  await app.register(operationalScopeCiRoutes, {
    prefix: "/api/operational-scopes",
  });

  await app.register(operationalScopeRoutes, {
    prefix: "/api/operational-scopes",
  });

  await app.register(companyRoutes, {
    prefix: "/api/companies",
  });

  await app.register(organizationRoutes, {
    prefix: "/api/companies",
  });

  await app.register(contractRoutes, {
    prefix: "/api/contracts",
  });

  await app.register(contractPartyRoutes);

  await app.register(wbsRoutes, {
    prefix: "/api",
  });

  await app.register(scheduleRoutes, {
    prefix: "/api",
  });

  await app.register(taskRoutes, {
    prefix: "/api",
  });

  await app.register(issueRoutes, {
    prefix: "/api",
  });

  await app.register(riskRoutes, {
    prefix: "/api",
  });

  await app.register(changeRoutes, {
    prefix: "/api",
  });

  await app.register(evidenceRoutes, {
    prefix: "/api",
  });

  await app.register(ciRoutes, {
    prefix: "/api",
  });

  await app.register(ciTypeRoutes, {
    prefix: "/api",
  });
  await app.register(ciRelationshipRoutes, {
    prefix: "/api",
  });

  await app.register(ciChangeHistoryRoutes, {
    prefix: "/api",
  });

  await app.register(serverRoutes, {
    prefix: "/api",
  });

  await app.register(networkRoutes, {
    prefix: "/api",
  });

  await app.register(databaseInstanceRoutes, {
    prefix: "/api",
  });

  await app.register(databaseRoutes, {
    prefix: "/api",
  });

  app.get("/health", async () => {
    return {
      status: "UP",
      service: "pmis-bff",
    };
  });

  await app.listen({
    port: env.port,
    host: env.host,
  });

  app.log.info(
    { sessionStore: env.sessionStore },
    "Session store initialized",
  );

  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    app.log.info({ signal }, "Shutting down server");

    try {
      await app.close();
      process.exit(0);
    } catch (error) {
      app.log.error(error, "Server shutdown failed");
      process.exit(1);
    }
  };

  process.once("SIGINT", () => {
    void shutdown("SIGINT");
  });

  process.once("SIGTERM", () => {
    void shutdown("SIGTERM");
  });
}

startServer().catch((error: unknown) => {
  app.log.error(error);
  process.exit(1);
});


import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  CreateDatabaseRequest,
  DatabaseResponse,
} from "../types/database.types.js";

export class DatabaseService {
  /**
   * Database 등록
   */
  async createDatabase(
    accessToken: string,
    instanceId: number,
    request: CreateDatabaseRequest,
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseResponse | null> {
    return backendApiClient.request<DatabaseResponse>({
      method: "POST",
      path: `/api/database-instances/${instanceId}/databases`,
      accessToken,
      body: request,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const databaseService = new DatabaseService();
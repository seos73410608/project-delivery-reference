
import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  DatabaseInstancePageResponse,
  SearchDatabaseInstancesRequest,
} from "../types/database-instance.types.js";

export class DatabaseInstanceService {
  async getDatabaseInstances(
    accessToken: string,
    query: SearchDatabaseInstancesRequest = {},
    authContext?: BackendApiAuthContext,
  ): Promise<DatabaseInstancePageResponse | null> {
    const params = new URLSearchParams();

    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null) {
        params.set(key, String(value));
      }
    }

    const queryString = params.toString();
    const path = queryString
      ? `/api/database-instances?${queryString}`
      : "/api/database-instances";

    return backendApiClient.request<DatabaseInstancePageResponse>({
      method: "GET",
      path,
      accessToken,
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const databaseInstanceService = new DatabaseInstanceService();

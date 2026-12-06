import { backendApiClient } from "../../common/backend/backend-api.client.js";
import type { BackendApiAuthContext } from "../../common/backend/backend-api.types.js";

import type {
  CiChangeHistoryPageResponse,
  CiChangeHistoryQuery,
} from "../types/ci-change-history.types.js";

export class CiChangeHistoryService {
  async getChangeHistories(
    accessToken: string,
    ciId: number,
    query: CiChangeHistoryQuery,
    authContext?: BackendApiAuthContext,
  ): Promise<CiChangeHistoryPageResponse | null> {
    return backendApiClient.request<CiChangeHistoryPageResponse>({
      method: "GET",
      path: `/api/configuration-items/${ciId}/change-histories`,
      accessToken,
      query: {
        page:
          query.page === undefined
            ? undefined
            : String(query.page),
        size:
          query.size === undefined
            ? undefined
            : String(query.size),
        sortBy: query.sortBy,
        direction: query.direction,
      },
      ...(authContext ? { authContext } : {}),
    });
  }
}

export const ciChangeHistoryService =
  new CiChangeHistoryService();

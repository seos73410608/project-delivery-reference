package com.seos.cmdb.ci.dto.response;

import com.fasterxml.jackson.databind.JsonNode;

public record CiChangeDetailResponse(
        String attributeKey,
        JsonNode beforeData,
        JsonNode afterData
) {
}
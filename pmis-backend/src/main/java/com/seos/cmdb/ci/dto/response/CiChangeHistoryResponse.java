package com.seos.cmdb.ci.dto.response;

import com.seos.cmdb.ci.entity.CiChangeEventType;

import java.time.OffsetDateTime;
import java.util.List;

public record CiChangeHistoryResponse(
        Long id,
        CiChangeEventType eventType,
        Long changedById,
        String changedByName,
        OffsetDateTime changedAt,
        String changeSummary,
        List<CiChangeDetailResponse> details
) {
}
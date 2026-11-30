
package com.seos.pmis.operation.dto.request;

import com.seos.pmis.operation.entity.OperationParticipantRole;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;

import java.time.LocalDate;

@Getter
public class OperationParticipantCreateRequest {

    @NotNull(message = "참여 회사 ID는 필수입니다.")
    private Long companyId;

    private Long organizationId;

    @NotNull(message = "참여 역할은 필수입니다.")
    private OperationParticipantRole role;

    private boolean primary = false;

    @NotNull(message = "참여 시작일은 필수입니다.")
    private LocalDate effectiveFrom;

    @Size(max = 500, message = "참여 설명은 500자 이하여야 합니다.")
    private String description;
}

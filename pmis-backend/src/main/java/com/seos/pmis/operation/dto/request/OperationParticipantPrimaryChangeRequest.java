
package com.seos.pmis.operation.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;

@Getter
public class OperationParticipantPrimaryChangeRequest {

    @NotNull(message = "대표 참여자 여부는 필수입니다.")
    private Boolean primary;
}

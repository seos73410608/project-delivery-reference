
package com.seos.pmis.operation.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;

import java.time.LocalDate;

@Getter
public class OperationParticipantCloseRequest {

    @NotNull(message = "참여 종료일은 필수입니다.")
    private LocalDate effectiveTo;
}

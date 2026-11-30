
package com.seos.pmis.operation.exception;

import com.seos.common.exception.code.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum OperationErrorCode implements ErrorCode {

    OPERATION_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "PMIS_OPERATION_001",
            "운영 서비스를 찾을 수 없습니다."),

    OPERATION_DUPLICATE(
            HttpStatus.CONFLICT,
            "PMIS_OPERATION_002",
            "동일한 운영 코드가 이미 존재합니다."),

    OPERATION_MANAGER_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "PMIS_OPERATION_003",
            "운영 담당자를 찾을 수 없습니다."),

    OPERATION_PERIOD_INVALID(
            HttpStatus.BAD_REQUEST,
            "PMIS_OPERATION_004",
            "운영 기간이 올바르지 않습니다."),

    OPERATION_STATUS_INVALID(
            HttpStatus.BAD_REQUEST,
            "PMIS_OPERATION_005",
            "운영 상태가 올바르지 않습니다."),

    OPERATION_PARTICIPANT_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "PMIS_OPERATION_006",
            "운영 참여 정보를 찾을 수 없습니다."),

    OPERATION_PARTICIPANT_DUPLICATE(
            HttpStatus.CONFLICT,
            "PMIS_OPERATION_007",
            "동일한 운영 참여 정보가 이미 존재합니다."),

    OPERATION_PARTICIPANT_COMPANY_INVALID(
            HttpStatus.BAD_REQUEST,
            "PMIS_OPERATION_008",
            "참여 회사가 존재하지 않거나 활성 상태가 아닙니다."),

    OPERATION_PARTICIPANT_ORGANIZATION_INVALID(
            HttpStatus.BAD_REQUEST,
            "PMIS_OPERATION_009",
            "참여 조직이 존재하지 않거나 선택한 회사에 속하지 않거나 활성 상태가 아닙니다."),

    OPERATION_PARTICIPANT_PRIMARY_INVALID(
            HttpStatus.BAD_REQUEST,
            "PMIS_OPERATION_010",
            "대표 참여자로 지정할 수 없는 참여 정보입니다."),

    OPERATION_PARTICIPANT_PERIOD_INVALID(
            HttpStatus.BAD_REQUEST,
            "PMIS_OPERATION_011",
            "참여 기간이 올바르지 않습니다.");

    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

    OperationErrorCode(
            HttpStatus httpStatus,
            String code,
            String message
    ) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.message = message;
    }
}

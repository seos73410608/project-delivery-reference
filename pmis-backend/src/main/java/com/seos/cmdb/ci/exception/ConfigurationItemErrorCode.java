
package com.seos.cmdb.ci.exception;

import com.seos.common.exception.code.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ConfigurationItemErrorCode implements ErrorCode {

    CI_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "CMDB_CI_001",
            "Configuration Item을 찾을 수 없습니다."),

    CI_TYPE_NOT_ASSIGNABLE(
            HttpStatus.BAD_REQUEST,
            "CMDB_CI_002",
            "Configuration Item을 등록할 수 없는 CI Type입니다."),

    CI_MANAGER_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "CMDB_CI_003",
            "담당자를 찾을 수 없습니다."),

    CI_MANAGER_DISABLED(
            HttpStatus.BAD_REQUEST,
            "CMDB_CI_004",
            "비활성화된 사용자는 CI 담당자로 지정할 수 없습니다."),

    CI_VERSION_CONFLICT(
            HttpStatus.CONFLICT,
            "CMDB_CI_005",
            "CI 정보가 다른 사용자에 의해 변경되었습니다. 최신 정보를 조회한 후 다시 시도해 주세요."),

    CI_INVALID_STATUS_TRANSITION(
            HttpStatus.BAD_REQUEST,
            "CMDB_CI_006",
            "허용되지 않은 CI 상태 변경입니다.");

    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

    ConfigurationItemErrorCode(
            HttpStatus httpStatus,
            String code,
            String message) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.message = message;
    }
}

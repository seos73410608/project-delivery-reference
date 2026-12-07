package com.seos.pmis.project.exception;

import com.seos.common.exception.code.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum ProjectConfigurationItemErrorCode implements ErrorCode {

    CI_ALREADY_LINKED(
            HttpStatus.CONFLICT,
            "PROJECT_CI_001",
            "이미 프로젝트에 연결된 Configuration Item입니다."
    );

    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

    ProjectConfigurationItemErrorCode(
            HttpStatus httpStatus,
            String code,
            String message
    ) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.message = message;
    }
}

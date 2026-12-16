package com.seos.cmdb.network.exception;

import com.seos.common.exception.code.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum NetworkErrorCode implements ErrorCode {

    NETWORK_CI_TYPE_REQUIRED(
            HttpStatus.BAD_REQUEST,
            "CMDB_NETWORK_001",
            "Network 등록에는 SWITCH, ROUTER, FIREWALL 유형의 CI Type이 필요합니다."),

    NETWORK_DETAIL_REQUIRED(
            HttpStatus.BAD_REQUEST,
            "CMDB_NETWORK_002",
            "선택한 Network CI 유형에 필요한 상세정보가 누락되었습니다."),

    NETWORK_CI_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "CMDB_NETWORK_003",
            "Network 조회 대상 CI를 찾을 수 없습니다."),

    NETWORK_DETAIL_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "CMDB_NETWORK_004",
            "Network 공통 상세정보를 찾을 수 없습니다.");

    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

    NetworkErrorCode(
            HttpStatus httpStatus,
            String code,
            String message
    ) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.message = message;
    }
}
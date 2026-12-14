package com.seos.cmdb.database.exception;

import com.seos.common.exception.code.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public enum DatabaseErrorCode implements ErrorCode {

    DATABASE_CI_TYPE_REQUIRED(
            HttpStatus.BAD_REQUEST,
            "CMDB_DATABASE_001",
            "데이터베이스 인스턴스에는 DATABASE 유형의 CI Type이 필요합니다."),

    DATABASE_INSTANCE_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "CMDB_DATABASE_002",
            "데이터베이스 인스턴스를 찾을 수 없습니다."),

    DATABASE_INSTANCE_CI_ALREADY_CONNECTED(
            HttpStatus.CONFLICT,
            "CMDB_DATABASE_003",
            "해당 CI는 이미 다른 데이터베이스 인스턴스에 연결되어 있습니다."),

    DATABASE_CI_CONNECTION_CONFLICT(
            HttpStatus.BAD_REQUEST,
            "CMDB_DATABASE_004",
            "신규 CI 생성과 기존 CI 연결을 동시에 요청할 수 없습니다."),

    DATABASE_NOT_FOUND(
            HttpStatus.NOT_FOUND,
            "CMDB_DATABASE_005",
            "데이터베이스를 찾을 수 없습니다."),

    DATABASE_NAME_DUPLICATED(
            HttpStatus.CONFLICT,
            "CMDB_DATABASE_006",
            "동일한 데이터베이스 인스턴스에 같은 이름의 데이터베이스가 이미 존재합니다."),

    INVALID_DATABASE_STATUS_TRANSITION(
            HttpStatus.BAD_REQUEST,
            "CMDB_DATABASE_007",
            "허용되지 않은 데이터베이스 상태 변경입니다."),

    DATABASE_INSTANCE_HAS_NON_RETIRED_DATABASES(
            HttpStatus.CONFLICT,
            "CMDB_DATABASE_008",
            "폐기되지 않은 하위 데이터베이스가 존재하여 인스턴스를 폐기할 수 없습니다.");


    private final HttpStatus httpStatus;
    private final String code;
    private final String message;

    DatabaseErrorCode(
            HttpStatus httpStatus,
            String code,
            String message
    ) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.message = message;
    }
}
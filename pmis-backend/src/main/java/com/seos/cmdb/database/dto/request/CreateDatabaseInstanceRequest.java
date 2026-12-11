package com.seos.cmdb.database.dto.request;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;

@Getter
public class CreateDatabaseInstanceRequest {

    /**
     * 데이터베이스 인스턴스 이름
     */
    @NotBlank(message = "인스턴스 이름은 필수입니다.")
    @Size(max = 200, message = "인스턴스 이름은 200자 이하입니다.")
    private String instanceName;

    /**
     * DBMS 제품명
     */
    @NotBlank(message = "DBMS 제품명은 필수입니다.")
    @Size(max = 100, message = "DBMS 제품명은 100자 이하입니다.")
    private String dbmsProduct;

    /**
     * DBMS 버전
     */
    @Size(max = 100, message = "DBMS 버전은 100자 이하입니다.")
    private String dbmsVersion;

    /**
     * 운영 환경
     */
    @NotNull(message = "운영 환경은 필수입니다.")
    private CiEnvironment environment;

    /**
     * 인스턴스 중요도
     */
    @NotNull(message = "인스턴스 중요도는 필수입니다.")
    private DatabaseImportance importance;

    /**
     * 인스턴스 운영 상태
     */
    @NotNull(message = "인스턴스 상태는 필수입니다.")
    private DatabaseStatus status;

    /**
     * 인스턴스 설명
     */
    @Size(max = 5000, message = "인스턴스 설명은 5000자 이하입니다.")
    private String description;

    /**
     * 연결할 기존 DATABASE CI ID
     */
    private Long ciId;

    /**
     * 신규 DATABASE CI 이름
     */
    @Size(max = 200, message = "CI 이름은 200자 이하입니다.")
    private String ciName;

    /**
     * 신규 DATABASE CI 유형 ID
     */
    private Long ciTypeId;

    /**
     * 신규 CI 담당자 ID
     */
    private Long managerId;

    /**
     * 신규 CI 위치
     */
    @Size(max = 200, message = "CI 위치는 200자 이하입니다.")
    private String location;

    /**
     * 신규 CI 설명
     */
    @Size(max = 5000, message = "CI 설명은 5000자 이하입니다.")
    private String ciDescription;
}
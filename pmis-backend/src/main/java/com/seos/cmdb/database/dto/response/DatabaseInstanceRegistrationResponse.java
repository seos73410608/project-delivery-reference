package com.seos.cmdb.database.dto.response;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class DatabaseInstanceRegistrationResponse {

    private Long id;

    private String instanceName;

    private String dbmsProduct;

    private String dbmsVersion;

    private CiEnvironment environment;

    private DatabaseImportance importance;

    private DatabaseStatus status;

    private String description;

    /**
     * 연결된 CI 정보
     * CI 없이 등록한 경우 null
     */
    private Long ciId;

    private String ciCode;

    private String ciName;

    private Long ciTypeId;

    private String ciTypeCode;

    private String ciTypeName;

    private CiStatus ciStatus;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    /**
     * Entity → Response
     */
    public static DatabaseInstanceRegistrationResponse from(
            DatabaseInstance databaseInstance) {
        var ci = databaseInstance.getConfigurationItem();

        return DatabaseInstanceRegistrationResponse.builder()
                .id(databaseInstance.getId())
                .instanceName(databaseInstance.getInstanceName())
                .dbmsProduct(databaseInstance.getDbmsProduct())
                .dbmsVersion(databaseInstance.getDbmsVersion())
                .environment(databaseInstance.getEnvironment())
                .importance(databaseInstance.getImportance())
                .status(databaseInstance.getStatus())
                .description(databaseInstance.getDescription())
                .ciId(ci != null ? ci.getId() : null)
                .ciCode(ci != null ? ci.getCiCode() : null)
                .ciName(ci != null ? ci.getCiName() : null)
                .ciTypeId(ci != null ? ci.getCiType().getId() : null)
                .ciTypeCode(ci != null ? ci.getCiType().getCode() : null)
                .ciTypeName(ci != null ? ci.getCiType().getName() : null)
                .ciStatus(ci != null ? ci.getStatus() : null)
                .createdAt(databaseInstance.getCreatedAt())
                .updatedAt(databaseInstance.getUpdatedAt())
                .build();
    }
}
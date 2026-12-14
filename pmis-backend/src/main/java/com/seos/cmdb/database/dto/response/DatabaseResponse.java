package com.seos.cmdb.database.dto.response;

import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class DatabaseResponse {

    private Long id;

    private Long databaseInstanceId;
    private String instanceName;

    private String databaseName;
    private String purpose;
    private DatabaseImportance importance;
    private DatabaseStatus status;
    private String description;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static DatabaseResponse from(Database database) {
        return DatabaseResponse.builder()
                .id(database.getId())
                .databaseInstanceId(database.getDatabaseInstance().getId())
                .instanceName(database.getDatabaseInstance().getInstanceName())
                .databaseName(database.getDatabaseName())
                .purpose(database.getPurpose())
                .importance(database.getImportance())
                .status(database.getStatus())
                .description(database.getDescription())
                .createdAt(database.getCreatedAt())
                .updatedAt(database.getUpdatedAt())
                .build();
    }
}
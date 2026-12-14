package com.seos.cmdb.database.dto.request;

import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;

@Getter
public class CreateDatabaseRequest {

    @NotBlank(message = "데이터베이스 이름은 필수입니다.")
    @Size(max = 200, message = "데이터베이스 이름은 200자 이하입니다.")
    private String databaseName;

    @Size(max = 500, message = "데이터베이스 용도는 500자 이하입니다.")
    private String purpose;

    @NotNull(message = "데이터베이스 중요도는 필수입니다.")
    private DatabaseImportance importance;

    @NotNull(message = "데이터베이스 상태는 필수입니다.")
    private DatabaseStatus status;

    @Size(max = 5000, message = "데이터베이스 설명은 5000자 이하입니다.")
    private String description;
}
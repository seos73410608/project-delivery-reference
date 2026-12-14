package com.seos.cmdb.database.dto.request;

import com.seos.cmdb.database.entity.DatabaseStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;

@Getter
public class ChangeDatabaseStatusRequest {

    @NotNull(message = "변경할 데이터베이스 상태는 필수입니다.")
    private DatabaseStatus status;
}
package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.UpdateDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DatabaseInstanceUpdateService {

    private final DatabaseInstanceRepository databaseInstanceRepository;

    /**
     * 데이터베이스 인스턴스 정보 수정
     */
    @Transactional
    public DatabaseInstanceResponse update(
            Long id,
            UpdateDatabaseInstanceRequest request
    ) {
        DatabaseInstance databaseInstance = databaseInstanceRepository.findById(id)
                .orElseThrow(() -> new BusinessException(
                        DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND
                ));

        databaseInstance.updateDetails(
                request.getInstanceName(),
                request.getDbmsProduct(),
                request.getDbmsVersion(),
                request.getEnvironment(),
                request.getImportance(),
                request.getStatus(),
                request.getDescription()
        );

        return DatabaseInstanceResponse.from(databaseInstance);
    }
}
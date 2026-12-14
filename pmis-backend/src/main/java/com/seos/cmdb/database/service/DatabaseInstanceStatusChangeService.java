
package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.ChangeDatabaseStatusRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.cmdb.database.repository.DatabaseRepository;
import com.seos.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class DatabaseInstanceStatusChangeService {

    private final DatabaseInstanceRepository databaseInstanceRepository;
    private final DatabaseRepository databaseRepository;

    /**
     * 데이터베이스 인스턴스 상태 변경
     */
    public DatabaseInstanceResponse changeStatus(
            Long databaseInstanceId,
            ChangeDatabaseStatusRequest request
    ) {
        DatabaseInstance databaseInstance = databaseInstanceRepository.findById(databaseInstanceId)
                .orElseThrow(() ->
                        new BusinessException(DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND)
                );

        if (request.getStatus() == DatabaseStatus.RETIRED
                && databaseInstance.getStatus() != DatabaseStatus.RETIRED
                && databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                        databaseInstanceId,
                        DatabaseStatus.RETIRED
                )) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_INSTANCE_HAS_NON_RETIRED_DATABASES
            );
        }

        try {
            databaseInstance.changeStatus(request.getStatus());
        } catch (IllegalStateException | IllegalArgumentException exception) {
            throw new BusinessException(
                    DatabaseErrorCode.INVALID_DATABASE_STATUS_TRANSITION
            );
        }

        return DatabaseInstanceResponse.from(databaseInstance);
    }
}

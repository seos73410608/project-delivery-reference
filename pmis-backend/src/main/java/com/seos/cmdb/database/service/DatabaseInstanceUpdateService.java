
package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.UpdateDatabaseInstanceRequest;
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
public class DatabaseInstanceUpdateService {

    private final DatabaseInstanceRepository databaseInstanceRepository;
    private final DatabaseRepository databaseRepository;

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

        // 인스턴스를 RETIRED로 변경하는 경우 하위 데이터베이스 상태 검증
        if (databaseInstance.getStatus() != DatabaseStatus.RETIRED
                && request.getStatus() == DatabaseStatus.RETIRED
                && databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                        id,
                        DatabaseStatus.RETIRED
                )) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_INSTANCE_HAS_NON_RETIRED_DATABASES
            );
        }

        try {
            databaseInstance.updateDetails(
                    request.getInstanceName(),
                    request.getDbmsProduct(),
                    request.getDbmsVersion(),
                    request.getEnvironment(),
                    request.getImportance(),
                    request.getStatus(),
                    request.getDescription()
            );
        } catch (IllegalStateException | IllegalArgumentException exception) {
            throw new BusinessException(
                    DatabaseErrorCode.INVALID_DATABASE_STATUS_TRANSITION
            );
        }

        return DatabaseInstanceResponse.from(databaseInstance);
    }
}

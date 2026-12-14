package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.UpdateDatabaseRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseRepository;
import com.seos.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional
public class DatabaseUpdateService {

    private final DatabaseRepository databaseRepository;

    /**
     * 데이터베이스 정보 수정
     */
    public DatabaseResponse update(
            Long databaseId,
            UpdateDatabaseRequest request
    ) {
        Database database = databaseRepository.findById(databaseId)
                .orElseThrow(() ->
                        new BusinessException(DatabaseErrorCode.DATABASE_NOT_FOUND)
                );

        // 데이터베이스 이름이 변경된 경우에만 동일 인스턴스 내 중복 검사
        if (!database.getDatabaseName().equals(request.getDatabaseName())) {
            Long databaseInstanceId = database.getDatabaseInstance().getId();

            boolean duplicated =
                    databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                            databaseInstanceId,
                            request.getDatabaseName()
                    );

            if (duplicated) {
                throw new BusinessException(
                        DatabaseErrorCode.DATABASE_NAME_DUPLICATED
                );
            }
        }

        database.updateDetails(
                request.getDatabaseName(),
                request.getPurpose(),
                request.getImportance(),
                request.getStatus(),
                request.getDescription()
        );

        return DatabaseResponse.from(database);
    }
}
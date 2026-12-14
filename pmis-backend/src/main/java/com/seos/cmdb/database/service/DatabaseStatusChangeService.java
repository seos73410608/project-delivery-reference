package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.ChangeDatabaseStatusRequest;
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
public class DatabaseStatusChangeService {

    private final DatabaseRepository databaseRepository;

    /**
     * 데이터베이스 상태 변경
     */
    public DatabaseResponse changeStatus(
            Long databaseId,
            ChangeDatabaseStatusRequest request
    ) {
        Database database = databaseRepository.findById(databaseId)
                .orElseThrow(() ->
                        new BusinessException(DatabaseErrorCode.DATABASE_NOT_FOUND)
                );

        try {
            database.changeStatus(request.getStatus());
        } catch (IllegalStateException | IllegalArgumentException exception) {
            throw new BusinessException(
                    DatabaseErrorCode.INVALID_DATABASE_STATUS_TRANSITION
            );
        }

        return DatabaseResponse.from(database);
    }
}
package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.CreateDatabaseRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.cmdb.database.repository.DatabaseRepository;
import com.seos.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DatabaseRegistrationService {

    private final DatabaseInstanceRepository databaseInstanceRepository;
    private final DatabaseRepository databaseRepository;

    @Transactional
    public DatabaseResponse register(Long databaseInstanceId, CreateDatabaseRequest request) {
        DatabaseInstance databaseInstance = databaseInstanceRepository.findById(databaseInstanceId)
                .orElseThrow(() ->
                        new BusinessException(DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND)
                );

        boolean duplicated = databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                databaseInstanceId,
                request.getDatabaseName()
        );

        if (duplicated) {
            throw new BusinessException(DatabaseErrorCode.DATABASE_NAME_DUPLICATED);
        }

        Database database = Database.builder()
                .databaseInstance(databaseInstance)
                .databaseName(request.getDatabaseName())
                .purpose(request.getPurpose())
                .importance(request.getImportance())
                .status(request.getStatus())
                .description(request.getDescription())
                .build();

        Database savedDatabase = databaseRepository.save(database);

        return DatabaseResponse.from(savedDatabase);
    }
}
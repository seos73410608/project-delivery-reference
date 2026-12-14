
package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.cmdb.database.repository.DatabaseRepository;
import com.seos.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DatabaseQueryService {

    private final DatabaseRepository databaseRepository;
    private final DatabaseInstanceRepository databaseInstanceRepository;

    /**
     * 전체 및 조건별 데이터베이스 조회
     */
    public List<DatabaseResponse> search(
            Long databaseInstanceId,
            DatabaseImportance importance,
            DatabaseStatus status,
            String keyword
    ) {
        String normalizedKeyword = normalizeKeyword(keyword);

        return databaseRepository.search(
                        databaseInstanceId,
                        importance,
                        status,
                        normalizedKeyword
                )
                .stream()
                .map(DatabaseResponse::from)
                .toList();
    }

    /**
     * ID 기준 데이터베이스 단건 조회
     */
    public DatabaseResponse findById(Long id) {
        return databaseRepository.findById(id)
                .map(DatabaseResponse::from)
                .orElseThrow(() ->
                        new BusinessException(DatabaseErrorCode.DATABASE_NOT_FOUND)
                );
    }

    /**
     * 데이터베이스 인스턴스별 데이터베이스 조회
     */
    public List<DatabaseResponse> findByDatabaseInstanceId(
            Long databaseInstanceId
    ) {
        if (!databaseInstanceRepository.existsById(databaseInstanceId)) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND
            );
        }

        return databaseRepository
                .findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(databaseInstanceId)
                .stream()
                .map(DatabaseResponse::from)
                .toList();
    }

    private String normalizeKeyword(String keyword) {
        if (keyword == null || keyword.isBlank()) {
            return null;
        }

        return keyword.trim();
    }
}

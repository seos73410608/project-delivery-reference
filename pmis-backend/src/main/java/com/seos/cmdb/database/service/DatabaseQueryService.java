package com.seos.cmdb.database.service;

import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.repository.DatabaseRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DatabaseQueryService {

    private final DatabaseRepository databaseRepository;

    /**
     * 전체 데이터베이스 조회
     */
    public List<Database> findAll() {
        return databaseRepository.findAll();
    }

    /**
     * ID 기준 데이터베이스 조회
     */
    public Optional<Database> findById(Long id) {
        return databaseRepository.findById(id);
    }

    /**
     * 데이터베이스 인스턴스별 데이터베이스 조회
     */
    public List<Database> findByDatabaseInstanceId(Long databaseInstanceId) {
        return databaseRepository
                .findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(databaseInstanceId);
    }

    /**
     * 데이터베이스 인스턴스 내 특정 데이터베이스 조회
     */
    public Optional<Database> findByIdAndDatabaseInstanceId(
            Long id,
            Long databaseInstanceId
    ) {
        return databaseRepository.findByIdAndDatabaseInstanceId(
                id,
                databaseInstanceId
        );
    }

    /**
     * 중요도별 데이터베이스 조회
     */
    public List<Database> findByImportance(DatabaseImportance importance) {
        return databaseRepository
                .findAllByImportanceOrderByDatabaseNameAsc(importance);
    }

    /**
     * 운영 상태별 데이터베이스 조회
     */
    public List<Database> findByStatus(DatabaseStatus status) {
        return databaseRepository
                .findAllByStatusOrderByDatabaseNameAsc(status);
    }

    /**
     * 데이터베이스명 검색
     */
    public List<Database> searchByDatabaseName(String databaseName) {
        return databaseRepository
                .findAllByDatabaseNameContainingIgnoreCaseOrderByDatabaseNameAsc(
                        databaseName
                );
    }
}
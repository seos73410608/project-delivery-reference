package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DatabaseInstanceQueryService {

    private final DatabaseInstanceRepository databaseInstanceRepository;

    /**
     * 데이터베이스 인스턴스 전체 조회
     */
    public List<DatabaseInstance> findAll() {
        return databaseInstanceRepository.findAll();
    }

    /**
     * ID 기준 데이터베이스 인스턴스 조회
     */
    public Optional<DatabaseInstance> findById(Long id) {
        return databaseInstanceRepository.findById(id);
    }

    /**
     * 연결된 CI 기준 데이터베이스 인스턴스 조회
     */
    public Optional<DatabaseInstance> findByConfigurationItemId(Long ciId) {
        return databaseInstanceRepository.findByConfigurationItemId(ciId);
    }

    /**
     * 운영 환경별 데이터베이스 인스턴스 조회
     */
    public List<DatabaseInstance> findByEnvironment(CiEnvironment environment) {
        return databaseInstanceRepository
                .findAllByEnvironmentOrderByInstanceNameAsc(environment);
    }

    /**
     * 운영 상태별 데이터베이스 인스턴스 조회
     */
    public List<DatabaseInstance> findByStatus(DatabaseStatus status) {
        return databaseInstanceRepository
                .findAllByStatusOrderByInstanceNameAsc(status);
    }

    /**
     * 인스턴스명 검색
     */
    public List<DatabaseInstance> searchByInstanceName(String instanceName) {
        return databaseInstanceRepository
                .findAllByInstanceNameContainingIgnoreCaseOrderByInstanceNameAsc(
                        instanceName
                );
    }
}

package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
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
    public List<DatabaseInstanceResponse> findAll() {
        return databaseInstanceRepository.findAll()
                .stream()
                .map(DatabaseInstanceResponse::from)
                .toList();
    }

    /**
     * ID 기준 데이터베이스 인스턴스 조회
     */
    public Optional<DatabaseInstanceResponse> findById(Long id) {
        return databaseInstanceRepository.findById(id)
                .map(DatabaseInstanceResponse::from);
    }

    /**
     * 연결된 CI 기준 데이터베이스 인스턴스 조회
     */
    public Optional<DatabaseInstanceResponse> findByConfigurationItemId(Long ciId) {
        return databaseInstanceRepository.findByConfigurationItemId(ciId)
                .map(DatabaseInstanceResponse::from);
    }

    /**
     * 운영 환경별 데이터베이스 인스턴스 조회
     */
    public List<DatabaseInstanceResponse> findByEnvironment(
            CiEnvironment environment
    ) {
        return databaseInstanceRepository
                .findAllByEnvironmentOrderByInstanceNameAsc(environment)
                .stream()
                .map(DatabaseInstanceResponse::from)
                .toList();
    }

    /**
     * 운영 상태별 데이터베이스 인스턴스 조회
     */
    public List<DatabaseInstanceResponse> findByStatus(
            DatabaseStatus status
    ) {
        return databaseInstanceRepository
                .findAllByStatusOrderByInstanceNameAsc(status)
                .stream()
                .map(DatabaseInstanceResponse::from)
                .toList();
    }

    /**
     * 인스턴스명 검색
     */
    public List<DatabaseInstanceResponse> searchByInstanceName(
            String instanceName
    ) {
        return databaseInstanceRepository
                .findAllByInstanceNameContainingIgnoreCaseOrderByInstanceNameAsc(
                        instanceName
                )
                .stream()
                .map(DatabaseInstanceResponse::from)
                .toList();
    }
}

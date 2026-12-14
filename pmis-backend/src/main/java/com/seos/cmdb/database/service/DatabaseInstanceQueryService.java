
package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.request.SearchDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.cmdb.database.specification.DatabaseInstanceSpecification;
import com.seos.common.search.SearchPageableFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DatabaseInstanceQueryService {

    /**
     * 검색에서 허용하는 정렬 필드
     */
    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id",
            "instanceName",
            "dbmsProduct",
            "dbmsVersion",
            "environment",
            "importance",
            "status",
            "createdAt",
            "updatedAt"
    );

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

    /**
     * 데이터베이스 인스턴스 페이징 검색
     *
     * 지원 조건:
     * - keyword
     * - environment
     * - status
     * - page
     * - size
     * - sortBy
     * - direction
     *
     * 검색 조건은 AND로 조합한다.
     */
    public Page<DatabaseInstanceResponse> search(
            SearchDatabaseInstanceRequest request
    ) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Database instance search request is required."
            );
        }

        Pageable pageable = SearchPageableFactory.create(
                request.getPage(),
                request.getSize(),
                request.getSortBy(),
                request.getDirection(),
                "instanceName",
                Sort.Direction.ASC,
                ALLOWED_SORT_FIELDS
        );

        Specification<DatabaseInstance> specification =
                DatabaseInstanceSpecification.keyword(
                        request.getKeyword()
                ).and(
                        DatabaseInstanceSpecification.environment(
                                request.getEnvironment()
                        )
                ).and(
                        DatabaseInstanceSpecification.status(
                                request.getStatus()
                        )
                );

        return databaseInstanceRepository.findAll(
                        specification,
                        pageable
                )
                .map(DatabaseInstanceResponse::from);
    }
}

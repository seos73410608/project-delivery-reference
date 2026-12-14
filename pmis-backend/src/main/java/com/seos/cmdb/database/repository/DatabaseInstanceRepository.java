
package com.seos.cmdb.database.repository;

import com.seos.cmdb.database.entity.DatabaseInstance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface DatabaseInstanceRepository
        extends JpaRepository<DatabaseInstance, Long>,
                JpaSpecificationExecutor<DatabaseInstance> {

    /**
     * 연결된 CI 기준 데이터베이스 인스턴스 조회
     */
    Optional<DatabaseInstance> findByConfigurationItemId(Long ciId);

    /**
     * 운영 환경별 데이터베이스 인스턴스 조회
     */
    List<DatabaseInstance> findAllByEnvironmentOrderByInstanceNameAsc(
            com.seos.cmdb.ci.entity.CiEnvironment environment
    );

    /**
     * 운영 상태별 데이터베이스 인스턴스 조회
     */
    List<DatabaseInstance> findAllByStatusOrderByInstanceNameAsc(
            com.seos.cmdb.database.entity.DatabaseStatus status
    );

    /**
     * 인스턴스명 검색
     */
    List<DatabaseInstance> findAllByInstanceNameContainingIgnoreCaseOrderByInstanceNameAsc(
            String instanceName
    );
}

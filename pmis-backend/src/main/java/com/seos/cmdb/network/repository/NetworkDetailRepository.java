
package com.seos.cmdb.network.repository;

import com.seos.cmdb.network.entity.NetworkDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface NetworkDetailRepository extends JpaRepository<NetworkDetail, Long> {

    /**
     * CI ID로 네트워크 상세정보 조회
     */
    Optional<NetworkDetail> findByConfigurationItemId(Long ciId);

    /**
     * CI 연결 여부 확인
     */
    boolean existsByConfigurationItemId(Long ciId);
}

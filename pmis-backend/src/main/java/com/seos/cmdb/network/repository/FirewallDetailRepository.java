
package com.seos.cmdb.network.repository;

import com.seos.cmdb.network.entity.FirewallDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface FirewallDetailRepository extends JpaRepository<FirewallDetail, Long> {

    /**
     * 네트워크 공통 상세 ID로 방화벽 상세정보 조회
     */
    Optional<FirewallDetail> findByNetworkDetailId(Long networkDetailId);

    /**
     * 네트워크 공통 상세에 방화벽 상세정보 존재 여부 확인
     */
    boolean existsByNetworkDetailId(Long networkDetailId);
}

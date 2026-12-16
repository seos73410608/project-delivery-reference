
package com.seos.cmdb.network.repository;

import com.seos.cmdb.network.entity.SwitchDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface SwitchDetailRepository extends JpaRepository<SwitchDetail, Long> {

    /**
     * 네트워크 공통 상세 ID로 스위치 상세정보 조회
     */
    Optional<SwitchDetail> findByNetworkDetailId(Long networkDetailId);

    /**
     * 네트워크 공통 상세에 스위치 상세정보 존재 여부 확인
     */
    boolean existsByNetworkDetailId(Long networkDetailId);
}

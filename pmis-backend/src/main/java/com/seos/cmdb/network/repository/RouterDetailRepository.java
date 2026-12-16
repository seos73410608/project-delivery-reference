
package com.seos.cmdb.network.repository;

import com.seos.cmdb.network.entity.RouterDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RouterDetailRepository extends JpaRepository<RouterDetail, Long> {

    /**
     * 네트워크 공통 상세 ID로 라우터 상세정보 조회
     */
    Optional<RouterDetail> findByNetworkDetailId(Long networkDetailId);

    /**
     * 네트워크 공통 상세에 라우터 상세정보 존재 여부 확인
     */
    boolean existsByNetworkDetailId(Long networkDetailId);
}

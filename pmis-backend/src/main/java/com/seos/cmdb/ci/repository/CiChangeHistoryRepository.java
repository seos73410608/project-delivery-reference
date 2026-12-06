package com.seos.cmdb.ci.repository;

import com.seos.cmdb.ci.entity.CiChangeHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CiChangeHistoryRepository
        extends JpaRepository<CiChangeHistory, Long> {

    @EntityGraph(attributePaths = "changedBy")
    Page<CiChangeHistory> findAllByConfigurationItem_Id(
            Long ciId,
            Pageable pageable
    );
}
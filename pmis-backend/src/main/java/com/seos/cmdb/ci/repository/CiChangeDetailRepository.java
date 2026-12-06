package com.seos.cmdb.ci.repository;

import com.seos.cmdb.ci.entity.CiChangeDetail;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface CiChangeDetailRepository
        extends JpaRepository<CiChangeDetail, Long> {

    @EntityGraph(attributePaths = "history")
    List<CiChangeDetail> findAllByHistory_IdInOrderByIdAsc(
            Collection<Long> historyIds
    );
}
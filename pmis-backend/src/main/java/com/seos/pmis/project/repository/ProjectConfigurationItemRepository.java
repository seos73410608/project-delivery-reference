package com.seos.pmis.project.repository;

import com.seos.pmis.project.entity.ProjectConfigurationItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectConfigurationItemRepository
        extends JpaRepository<ProjectConfigurationItem, Long> {

    /**
     * 프로젝트에 연결된 CI 목록 조회
     */
    List<ProjectConfigurationItem> findByProject_IdOrderByCreatedAtDesc(
            Long projectId
    );

    /**
     * 프로젝트-CI 연결 여부 확인
     */
    boolean existsByProject_IdAndConfigurationItem_Id(
            Long projectId,
            Long ciId
    );

    /**
     * 프로젝트-CI 연결 조회
     */
    Optional<ProjectConfigurationItem> findByProject_IdAndConfigurationItem_Id(
            Long projectId,
            Long ciId
    );

    /**
     * 프로젝트에 연결된 CI 개수
     */
    long countByProject_Id(Long projectId);
}

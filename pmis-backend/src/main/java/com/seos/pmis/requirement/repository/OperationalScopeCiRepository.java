
package com.seos.pmis.requirement.repository;

import com.seos.pmis.requirement.entity.OperationalScopeCi;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface OperationalScopeCiRepository
        extends JpaRepository<OperationalScopeCi, Long> {

    /**
     * 현재 활성 상태인 Scope-CI 연결 목록
     */
    List<OperationalScopeCi>
    findAllByOperationalScopeIdAndEffectiveToIsNullOrderByEffectiveFromDesc(
            Long operationalScopeId
    );

    /**
     * 특정 Scope-CI의 현재 활성 연결 조회
     */
    Optional<OperationalScopeCi>
    findByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
            Long operationalScopeId,
            Long configurationItemId
    );

    /**
     * 특정 Scope-CI의 현재 활성 연결 존재 여부
     */
    boolean
    existsByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
            Long operationalScopeId,
            Long configurationItemId
    );

    /**
     * 특정 Scope의 전체 CI 연결 이력 조회
     */
    List<OperationalScopeCi>
    findAllByOperationalScopeIdOrderByEffectiveFromDesc(
            Long operationalScopeId
    );
}

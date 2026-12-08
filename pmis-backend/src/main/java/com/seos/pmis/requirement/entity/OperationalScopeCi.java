
package com.seos.pmis.requirement.entity;

import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Entity
@Builder
@Table(
        name = "operational_scope_cis",
        indexes = {
                @Index(
                        name = "idx_operational_scope_cis_scope_id",
                        columnList = "operational_scope_id"
                ),
                @Index(
                        name = "idx_operational_scope_cis_ci_id",
                        columnList = "ci_id"
                ),
                @Index(
                        name = "idx_operational_scope_cis_scope_effective",
                        columnList = "operational_scope_id, effective_from"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class OperationalScopeCi extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "operational_scope_id", nullable = false)
    private OperationalScope operationalScope;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ci_id", nullable = false)
    private ConfigurationItem configurationItem;

    @Column(name = "effective_from", nullable = false)
    private LocalDateTime effectiveFrom;

    @Column(name = "effective_to")
    private LocalDateTime effectiveTo;

    public static OperationalScopeCi create(
            OperationalScope operationalScope,
            ConfigurationItem configurationItem
    ) {
        return OperationalScopeCi.builder()
                .operationalScope(operationalScope)
                .configurationItem(configurationItem)
                .effectiveFrom(LocalDateTime.now())
                .build();
    }

    public void disconnect() {
        if (this.effectiveTo == null) {
            this.effectiveTo = LocalDateTime.now();
        }
    }

    public boolean isActive() {
        return this.effectiveTo == null;
    }
}

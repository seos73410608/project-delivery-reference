
package com.seos.cmdb.relationship.entity;

import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.common.entity.BaseEntity;
import com.seos.pmis.user.entity.User;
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
@Table(name = "ci_relationships")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class CiRelationship extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "source_ci_id", nullable = false)
    private ConfigurationItem sourceCi;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "target_ci_id", nullable = false)
    private ConfigurationItem targetCi;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "relationship_type_id", nullable = false)
    private CiRelationshipType relationshipType;

    @Column(length = 1000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Builder.Default
    @Column(nullable = false, length = 20)
    private RelationshipStatus status = RelationshipStatus.ACTIVE;

    @Column(name = "effective_from", nullable = false, updatable = false)
    private LocalDateTime effectiveFrom;

    @Column(name = "effective_to")
    private LocalDateTime effectiveTo;

    private LocalDateTime deactivatedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deactivated_by")
    private User deactivatedBy;

    @Column(length = 500)
    private String deactivationReason;

    @PrePersist
    protected void onCreate() {
        if (this.effectiveFrom == null) {
            this.effectiveFrom = LocalDateTime.now();
        }
    }

    public void updateDescription(String description) {
        this.description = description;
    }

    public void deactivate(User actor, String reason) {
        if (this.status == RelationshipStatus.INACTIVE) {
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        this.status = RelationshipStatus.INACTIVE;
        this.effectiveTo = now;
        this.deactivatedAt = now;
        this.deactivatedBy = actor;
        this.deactivationReason = reason;
    }
}

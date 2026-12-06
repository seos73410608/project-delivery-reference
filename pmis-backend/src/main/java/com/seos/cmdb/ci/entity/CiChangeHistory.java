package com.seos.cmdb.ci.entity;

import com.seos.pmis.user.entity.User;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

@Getter
@Entity
@Table(name = "ci_change_histories")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CiChangeHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ci_id", nullable = false)
    private ConfigurationItem configurationItem;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false, length = 30)
    private CiChangeEventType eventType;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "changed_by", nullable = false)
    private User changedBy;

    @Column(name = "changed_by_name", nullable = false, length = 100)
    private String changedByName;

    @Column(name = "changed_at", nullable = false)
    private OffsetDateTime changedAt;

    @Column(name = "change_summary", nullable = false, length = 500)
    private String changeSummary;

    @OneToMany(mappedBy = "history", cascade = CascadeType.PERSIST)
    private List<CiChangeDetail> details = new ArrayList<>();

    public CiChangeHistory(
            ConfigurationItem configurationItem,
            CiChangeEventType eventType,
            User changedBy,
            String changedByName,
            String changeSummary
    ) {
        this.configurationItem = configurationItem;
        this.eventType = eventType;
        this.changedBy = changedBy;
        this.changedByName = changedByName;
        this.changedAt = OffsetDateTime.now(ZoneOffset.UTC);
        this.changeSummary = changeSummary;
    }

    public void addDetail(CiChangeDetail detail) {
        details.add(detail);
    }
}
package com.seos.cmdb.ci.entity;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Getter
@Entity
@Table(name = "ci_change_details")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class CiChangeDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "history_id", nullable = false)
    private CiChangeHistory history;

    @Column(name = "attribute_key", nullable = false, length = 100)
    private String attributeKey;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "before_data", nullable = false, columnDefinition = "jsonb")
    private JsonNode beforeData;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "after_data", nullable = false, columnDefinition = "jsonb")
    private JsonNode afterData;

    public CiChangeDetail(
            CiChangeHistory history,
            String attributeKey,
            JsonNode beforeData,
            JsonNode afterData
    ) {
        this.history = history;
        this.attributeKey = attributeKey;
        this.beforeData = beforeData;
        this.afterData = afterData;
    }
}
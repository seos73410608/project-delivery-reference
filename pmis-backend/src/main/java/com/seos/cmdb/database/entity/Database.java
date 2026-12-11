package com.seos.cmdb.database.entity;

import com.seos.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Builder
@Table(
        name = "databases",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_databases_instance_name",
                        columnNames = {"database_instance_id", "database_name"}
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Database extends BaseEntity {

    /**
     * 데이터베이스 PK
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 소속 데이터베이스 인스턴스
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "database_instance_id",
            nullable = false
    )
    private DatabaseInstance databaseInstance;

    /**
     * 데이터베이스 이름
     */
    @Column(name = "database_name", nullable = false, length = 200)
    private String databaseName;

    /**
     * 데이터베이스 용도
     */
    @Column(length = 500)
    private String purpose;

    /**
     * 데이터베이스 중요도
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DatabaseImportance importance;

    /**
     * 운영 상태
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private DatabaseStatus status;

    /**
     * 설명
     */
    @Column(length = 5000)
    private String description;

    /**
     * 데이터베이스 정보 수정
     */
    public void updateDetails(
            String databaseName,
            String purpose,
            DatabaseImportance importance,
            DatabaseStatus status,
            String description
    ) {
        this.databaseName = databaseName;
        this.purpose = purpose;
        this.importance = importance;
        this.status = status;
        this.description = description;
    }
}
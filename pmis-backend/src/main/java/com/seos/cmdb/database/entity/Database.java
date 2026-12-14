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
        changeStatus(status);

        this.databaseName = databaseName;
        this.purpose = purpose;
        this.importance = importance;
        this.description = description;
    }

    /**
     * 데이터베이스 상태 변경
     */
    public void changeStatus(DatabaseStatus newStatus) {
        if (newStatus == null) {
            throw new IllegalArgumentException("변경할 데이터베이스 상태는 필수입니다.");
        }

        if (this.status == newStatus) {
            return;
        }

        if (this.status == DatabaseStatus.RETIRED) {
            throw new IllegalStateException("폐기된 데이터베이스는 상태를 변경할 수 없습니다.");
        }

        boolean allowed = switch (this.status) {
            case PLANNED -> true;
            case ACTIVE -> newStatus == DatabaseStatus.INACTIVE
                    || newStatus == DatabaseStatus.RETIRED;
            case INACTIVE -> newStatus == DatabaseStatus.ACTIVE
                    || newStatus == DatabaseStatus.RETIRED;
            case RETIRED -> false;
        };

        if (!allowed) {
            throw new IllegalStateException("허용되지 않은 데이터베이스 상태 변경입니다.");
        }

        this.status = newStatus;
    }
}
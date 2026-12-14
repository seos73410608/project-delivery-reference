package com.seos.cmdb.database.entity;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.ConfigurationItem;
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
        name = "database_instances",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_database_instances_ci_id",
                        columnNames = "ci_id"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class DatabaseInstance extends BaseEntity {

    /**
     * 데이터베이스 인스턴스 PK
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 연결된 공통 CI
     */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(
            name = "ci_id",
            unique = true
    )
    private ConfigurationItem configurationItem;

    /**
     * DBMS 인스턴스명
     */
    @Column(name = "instance_name", nullable = false, length = 200)
    private String instanceName;

    /**
     * DBMS 제품명
     */
    @Column(name = "dbms_product", nullable = false, length = 100)
    private String dbmsProduct;

    /**
     * DBMS 버전
     */
    @Column(name = "dbms_version", length = 100)
    private String dbmsVersion;

    /**
     * 운영 환경
     */
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CiEnvironment environment;

    /**
     * 인스턴스 중요도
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
     * 데이터베이스 인스턴스 정보 수정
     */
    public void updateDetails(
            String instanceName,
            String dbmsProduct,
            String dbmsVersion,
            CiEnvironment environment,
            DatabaseImportance importance,
            DatabaseStatus status,
            String description
    ) {
        changeStatus(status);

        this.instanceName = instanceName;
        this.dbmsProduct = dbmsProduct;
        this.dbmsVersion = dbmsVersion;
        this.environment = environment;
        this.importance = importance;
        this.description = description;
    }

    /**
     * 데이터베이스 인스턴스 상태 변경
     */
    public void changeStatus(DatabaseStatus newStatus) {
        if (newStatus == null) {
            throw new IllegalArgumentException(
                    "변경할 데이터베이스 인스턴스 상태는 필수입니다."
            );
        }

        if (this.status == newStatus) {
            return;
        }

        if (this.status == DatabaseStatus.RETIRED) {
            throw new IllegalStateException(
                    "폐기된 데이터베이스 인스턴스는 상태를 변경할 수 없습니다."
            );
        }

        boolean allowed = switch (this.status) {
            case PLANNED -> true;
            case ACTIVE ->
                    newStatus == DatabaseStatus.INACTIVE
                            || newStatus == DatabaseStatus.RETIRED;
            case INACTIVE ->
                    newStatus == DatabaseStatus.ACTIVE
                            || newStatus == DatabaseStatus.RETIRED;
            case RETIRED -> false;
        };

        if (!allowed) {
            throw new IllegalStateException(
                    "허용되지 않은 데이터베이스 인스턴스 상태 변경입니다."
            );
        }

        this.status = newStatus;
    }

    /**
     * 공통 CI 연결
     */
    public void connectConfigurationItem(ConfigurationItem configurationItem) {
        this.configurationItem = configurationItem;
    }

    /**
     * 공통 CI 연결 해제
     */
    public void disconnectConfigurationItem() {
        this.configurationItem = null;
    }
}
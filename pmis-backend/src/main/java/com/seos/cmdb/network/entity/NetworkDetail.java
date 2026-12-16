
package com.seos.cmdb.network.entity;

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
        name = "network_details",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_network_details_ci_id",
                        columnNames = "ci_id"
                )
        },
        indexes = {
                @Index(
                        name = "idx_network_details_hostname",
                        columnList = "hostname"
                ),
                @Index(
                        name = "idx_network_details_management_ip",
                        columnList = "management_ip"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class NetworkDetail extends BaseEntity {

    /**
     * 네트워크 상세정보 PK
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 연결된 공통 CI
     */
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "ci_id",
            nullable = false,
            unique = true
    )
    private ConfigurationItem configurationItem;

    /**
     * 호스트명
     */
    @Column(nullable = false, length = 200)
    private String hostname;

    /**
     * 제조사
     */
    @Column(length = 100)
    private String manufacturer;

    /**
     * 모델명
     */
    @Column(name = "model_name", length = 100)
    private String modelName;

    /**
     * 관리 IP
     */
    @Column(name = "management_ip", length = 100)
    private String managementIp;

    /**
     * 시리얼 번호
     */
    @Column(name = "serial_number", length = 100)
    private String serialNumber;

    /**
     * 펌웨어 버전
     */
    @Column(name = "firmware_version", length = 100)
    private String firmwareVersion;

    /**
     * 설치 위치
     */
    @Column(name = "installation_location", length = 200)
    private String installationLocation;

    /**
     * 네트워크 공통 상세정보 전체 수정
     */
    public void updateDetails(
            String hostname,
            String manufacturer,
            String modelName,
            String managementIp,
            String serialNumber,
            String firmwareVersion,
            String installationLocation
    ) {
        this.hostname = hostname;
        this.manufacturer = manufacturer;
        this.modelName = modelName;
        this.managementIp = managementIp;
        this.serialNumber = serialNumber;
        this.firmwareVersion = firmwareVersion;
        this.installationLocation = installationLocation;
    }
}

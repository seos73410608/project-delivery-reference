
package com.seos.cmdb.network.entity;

import com.seos.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Getter
@Entity
@Builder
@Table(
        name = "firewall_details",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_firewall_details_network_detail_id",
                        columnNames = "network_detail_id"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class FirewallDetail extends BaseEntity {

    /**
     * 방화벽 상세정보 PK
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 연결된 네트워크 공통 상세정보
     */
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(
            name = "network_detail_id",
            nullable = false,
            unique = true
    )
    private NetworkDetail networkDetail;

    /**
     * 방화벽 유형
     */
    @Column(name = "firewall_type", nullable = false, length = 50)
    private String firewallType;

    /**
     * 처리량 (Mbps)
     */
    @Column(name = "throughput_mbps", precision = 12, scale = 2)
    private BigDecimal throughputMbps;

    /**
     * VPN 지원 여부
     */
    @Column(name = "vpn_supported", nullable = false)
    @Builder.Default
    private Boolean vpnSupported = false;

    /**
     * IPS 지원 여부
     */
    @Column(name = "ips_supported", nullable = false)
    @Builder.Default
    private Boolean ipsSupported = false;

    /**
     * 고가용성 지원 여부
     */
    @Column(name = "ha_supported", nullable = false)
    @Builder.Default
    private Boolean haSupported = false;

    /**
     * 방화벽 상세정보 전체 수정
     */
    public void updateDetails(
            String firewallType,
            BigDecimal throughputMbps,
            Boolean vpnSupported,
            Boolean ipsSupported,
            Boolean haSupported
    ) {
        this.firewallType = firewallType;
        this.throughputMbps = throughputMbps;
        this.vpnSupported = vpnSupported;
        this.ipsSupported = ipsSupported;
        this.haSupported = haSupported;
    }
}

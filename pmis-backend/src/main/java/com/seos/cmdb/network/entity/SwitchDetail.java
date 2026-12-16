
package com.seos.cmdb.network.entity;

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
        name = "switch_details",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_switch_details_network_detail_id",
                        columnNames = "network_detail_id"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class SwitchDetail extends BaseEntity {

    /**
     * 스위치 상세정보 PK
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
     * 스위치 계층 (L2 / L3)
     */
    @Column(name = "switch_layer", nullable = false, length = 30)
    private String switchLayer;

    /**
     * 포트 수
     */
    @Column(name = "port_count", nullable = false)
    private Integer portCount;

    /**
     * PoE 지원 여부
     */
    @Column(name = "poe_supported", nullable = false)
    @Builder.Default
    private Boolean poeSupported = false;

    /**
     * VLAN 지원 여부
     */
    @Column(name = "vlan_supported", nullable = false)
    @Builder.Default
    private Boolean vlanSupported = false;

    /**
     * 스태킹 지원 여부
     */
    @Column(name = "stacking_supported", nullable = false)
    @Builder.Default
    private Boolean stackingSupported = false;

    /**
     * 스위치 상세정보 전체 수정
     */
    public void updateDetails(
            String switchLayer,
            Integer portCount,
            Boolean poeSupported,
            Boolean vlanSupported,
            Boolean stackingSupported
    ) {
        this.switchLayer = switchLayer;
        this.portCount = portCount;
        this.poeSupported = poeSupported;
        this.vlanSupported = vlanSupported;
        this.stackingSupported = stackingSupported;
    }
}

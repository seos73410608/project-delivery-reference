
package com.seos.cmdb.network.entity;

import com.seos.common.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;

@Getter
@Entity
@Builder
@Table(
        name = "router_details",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_router_details_network_detail_id",
                        columnNames = "network_detail_id"
                )
        }
)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class RouterDetail extends BaseEntity {

    /**
     * 라우터 상세정보 PK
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
     * 라우팅 유형
     */
    @Column(name = "routing_type", nullable = false, length = 50)
    private String routingType;

    /**
     * 지원 라우팅 프로토콜 목록 (JSONB 배열)
     */
    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "routing_protocols", columnDefinition = "jsonb")
    private List<String> routingProtocols;

    /**
     * WAN 인터페이스 수
     */
    @Column(name = "wan_interface_count", nullable = false)
    @Builder.Default
    private Integer wanInterfaceCount = 0;

    /**
     * LAN 인터페이스 수
     */
    @Column(name = "lan_interface_count", nullable = false)
    @Builder.Default
    private Integer lanInterfaceCount = 0;

    /**
     * 고가용성 지원 여부
     */
    @Column(name = "ha_supported", nullable = false)
    @Builder.Default
    private Boolean haSupported = false;

    /**
     * 라우터 상세정보 전체 수정
     */
    public void updateDetails(
            String routingType,
            List<String> routingProtocols,
            Integer wanInterfaceCount,
            Integer lanInterfaceCount,
            Boolean haSupported
    ) {
        this.routingType = routingType;
        this.routingProtocols = routingProtocols;
        this.wanInterfaceCount = wanInterfaceCount;
        this.lanInterfaceCount = lanInterfaceCount;
        this.haSupported = haSupported;
    }
}


package com.seos.cmdb.ci.repository;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public final class ConfigurationItemSpecification {

    private ConfigurationItemSpecification() {
    }

    /**
     * CI 목록 검색 조건
     *
     * keyword: CI 코드 또는 CI 이름 부분 일치
     * ciTypeId: CI 유형
     * status: CI 상태
     * environment: 운영 환경
     * managerId: 담당자
     * location: 설치/관리 위치 부분 일치
     */
    public static Specification<ConfigurationItem> search(
            String keyword,
            Long ciTypeId,
            CiStatus status,
            CiEnvironment environment,
            Long managerId,
            String location) {
        return ciCodeOrNameContains(keyword)
                .and(hasCiType(ciTypeId))
                .and(hasStatus(status))
                .and(hasEnvironment(environment))
                .and(hasManager(managerId))
                .and(locationContains(location));
    }

    private static Specification<ConfigurationItem> ciCodeOrNameContains(
            String keyword
    ) {
        return (root, query, criteriaBuilder) -> {
            if (!StringUtils.hasText(keyword)) {
                return null;
            }

            String pattern = "%" + keyword.trim().toLowerCase() + "%";

            return criteriaBuilder.or(
                    criteriaBuilder.like(
                            criteriaBuilder.lower(root.get("ciCode")),
                            pattern
                    ),
                    criteriaBuilder.like(
                            criteriaBuilder.lower(root.get("ciName")),
                            pattern
                    )
            );
        };
    }

    private static Specification<ConfigurationItem> hasCiType(
            Long ciTypeId
    ) {
        return (root, query, criteriaBuilder) -> {
            if (ciTypeId == null) {
                return null;
            }

            return criteriaBuilder.equal(
                    root.get("ciType").get("id"),
                    ciTypeId
            );
        };
    }

    private static Specification<ConfigurationItem> hasStatus(
            CiStatus status
    ) {
        return (root, query, criteriaBuilder) -> {
            if (status == null) {
                return null;
            }

            return criteriaBuilder.equal(
                    root.get("status"),
                    status
            );
        };
    }

    private static Specification<ConfigurationItem> hasEnvironment(
            CiEnvironment environment
    ) {
        return (root, query, criteriaBuilder) -> {
            if (environment == null) {
                return null;
            }

            return criteriaBuilder.equal(
                    root.get("environment"),
                    environment
            );
        };
    }

    private static Specification<ConfigurationItem> hasManager(
            Long managerId
    ) {
        return (root, query, criteriaBuilder) -> {
            if (managerId == null) {
                return null;
            }

            return criteriaBuilder.equal(
                    root.get("manager").get("id"),
                    managerId
            );
        };
    }

    private static Specification<ConfigurationItem> locationContains(
            String location
    ) {
        return (root, query, criteriaBuilder) -> {
            if (!StringUtils.hasText(location)) {
                return null;
            }

            return criteriaBuilder.like(
                    criteriaBuilder.lower(root.get("location")),
                    "%" + location.trim().toLowerCase() + "%"
            );
        };
    }
}

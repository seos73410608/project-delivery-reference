
package com.seos.cmdb.database.specification;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import org.springframework.data.jpa.domain.Specification;

public final class DatabaseInstanceSpecification {

    private DatabaseInstanceSpecification() {
    }

    /**
     * 인스턴스명 부분 검색
     *
     * 대소문자를 구분하지 않는다.
     */
    public static Specification<DatabaseInstance> keyword(
            String keyword
    ) {

        return (root, query, criteriaBuilder) -> {

            if (keyword == null || keyword.isBlank()) {
                return null;
            }

            return criteriaBuilder.like(
                    criteriaBuilder.lower(
                            root.get("instanceName")
                    ),
                    "%" + keyword.trim().toLowerCase() + "%"
            );
        };
    }

    /**
     * 운영 환경 검색
     */
    public static Specification<DatabaseInstance> environment(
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

    /**
     * 데이터베이스 인스턴스 상태 검색
     */
    public static Specification<DatabaseInstance> status(
            DatabaseStatus status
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
}

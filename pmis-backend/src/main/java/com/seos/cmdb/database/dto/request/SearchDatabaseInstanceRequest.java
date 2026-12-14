
package com.seos.cmdb.database.dto.request;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.entity.DatabaseStatus;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;

@Getter
@Setter
@NoArgsConstructor
public class SearchDatabaseInstanceRequest {

    /**
     * 데이터베이스 인스턴스명 검색어
     */
    private String keyword;

    /**
     * 운영 환경
     */
    private CiEnvironment environment;

    /**
     * 데이터베이스 인스턴스 상태
     */
    private DatabaseStatus status;

    /**
     * 정렬 필드
     */
    private String sortBy;

    /**
     * 정렬 방향
     */
    private String direction;

    /**
     * 페이지 번호 (0-based)
     */
    private Integer page = 0;

    /**
     * 페이지 크기
     */
    private Integer size = 20;
}

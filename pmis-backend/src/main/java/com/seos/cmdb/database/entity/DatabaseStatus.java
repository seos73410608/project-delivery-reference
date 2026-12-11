package com.seos.cmdb.database.entity;

/**
 * 데이터베이스 운영 상태
 */
public enum DatabaseStatus {

    /**
     * 구축 예정
     */
    PLANNED,

    /**
     * 운영 중
     */
    ACTIVE,

    /**
     * 사용 중지
     */
    INACTIVE,

    /**
     * 폐기
     */
    RETIRED
}
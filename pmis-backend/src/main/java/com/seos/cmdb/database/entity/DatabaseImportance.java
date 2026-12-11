package com.seos.cmdb.database.entity;

/**
 * 데이터베이스 중요도
 */
public enum DatabaseImportance {

    /**
     * 업무 핵심 데이터베이스
     */
    CRITICAL,

    /**
     * 중요 데이터베이스
     */
    HIGH,

    /**
     * 일반 데이터베이스
     */
    MEDIUM,

    /**
     * 중요도가 낮은 데이터베이스
     */
    LOW
}
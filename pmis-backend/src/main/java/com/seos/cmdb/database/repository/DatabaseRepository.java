package com.seos.cmdb.database.repository;

import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DatabaseRepository extends JpaRepository<Database, Long> {

    /**
     * 데이터베이스 인스턴스별 데이터베이스 조회
     */
    List<Database> findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(
            Long databaseInstanceId
    );

    /**
     * 데이터베이스 인스턴스 내 데이터베이스명 중복 확인(대소문자 구분)
     */
    boolean existsByDatabaseInstanceIdAndDatabaseName(
            Long databaseInstanceId,
            String databaseName
    );

    /**
     * 데이터베이스 인스턴스 내 특정 데이터베이스 조회
     */
    Optional<Database> findByIdAndDatabaseInstanceId(
            Long id,
            Long databaseInstanceId
    );

    /**
     * 중요도별 데이터베이스 조회
     */
    List<Database> findAllByImportanceOrderByDatabaseNameAsc(
            DatabaseImportance importance
    );

    /**
     * 운영 상태별 데이터베이스 조회
     */
    List<Database> findAllByStatusOrderByDatabaseNameAsc(
            DatabaseStatus status
    );

    /**
     * 데이터베이스명 검색
     */
    List<Database> findAllByDatabaseNameContainingIgnoreCaseOrderByDatabaseNameAsc(
            String databaseName
    );

    /**
     * 데이터베이스 복합 조건 조회
     *
     * 조건:
     * 1. 데이터베이스 인스턴스 ID
     * 2. 데이터베이스 중요도
     * 3. 데이터베이스 운영 상태
     * 4. 데이터베이스명 키워드
     */
    @Query("""
            SELECT d
            FROM Database d
            WHERE (:databaseInstanceId IS NULL
                   OR d.databaseInstance.id = :databaseInstanceId)
              AND (:importance IS NULL
                   OR d.importance = :importance)
              AND (:status IS NULL
                   OR d.status = :status)
              AND (:keyword IS NULL
                   OR LOWER(d.databaseName) LIKE LOWER(CONCAT('%', :keyword, '%')))
            ORDER BY d.databaseName ASC
            """)
    List<Database> search(
            @Param("databaseInstanceId") Long databaseInstanceId,
            @Param("importance") DatabaseImportance importance,
            @Param("status") DatabaseStatus status,
            @Param("keyword") String keyword
    );

    /**
     * 인스턴스에 RETIRED가 아닌 데이터베이스가 존재하는지 확인
     */
    boolean existsByDatabaseInstanceIdAndStatusNot(
            Long databaseInstanceId,
            DatabaseStatus status
    );
}
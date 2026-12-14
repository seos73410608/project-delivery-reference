package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.UpdateDatabaseRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.repository.DatabaseRepository;
import com.seos.common.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseUpdateServiceTest {

    @Mock
    private DatabaseRepository databaseRepository;

    @InjectMocks
    private DatabaseUpdateService databaseUpdateService;

    private DatabaseInstance createDatabaseInstance() {
        DatabaseInstance databaseInstance = DatabaseInstance.builder()
                .instanceName("PMIS-DB-INSTANCE")
                .build();

        ReflectionTestUtils.setField(databaseInstance, "id", 1L);

        return databaseInstance;
    }

    private Database createDatabase() {
        return createDatabase(DatabaseStatus.ACTIVE);
    }

    private Database createDatabase(DatabaseStatus status) {
        return Database.builder()
                .databaseInstance(createDatabaseInstance())
                .databaseName("pmis")
                .purpose("기존 업무 데이터베이스")
                .importance(DatabaseImportance.HIGH)
                .status(status)
                .description("기존 설명")
                .build();
    }

    private UpdateDatabaseRequest createRequest(
            String databaseName,
            String purpose,
            DatabaseImportance importance,
            DatabaseStatus status,
            String description
    ) {
        UpdateDatabaseRequest request = new UpdateDatabaseRequest();

        ReflectionTestUtils.setField(request, "databaseName", databaseName);
        ReflectionTestUtils.setField(request, "purpose", purpose);
        ReflectionTestUtils.setField(request, "importance", importance);
        ReflectionTestUtils.setField(request, "status", status);
        ReflectionTestUtils.setField(request, "description", description);

        return request;
    }

    @Test
    @DisplayName("데이터베이스 정보를 수정한다")
    void update_success() {
        // given
        Database database = createDatabase();

        UpdateDatabaseRequest request = createRequest(
                "pmis-prod",
                "운영 업무 데이터베이스",
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                "운영 데이터베이스 설명"
        );

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        when(databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                1L,
                "pmis-prod"
        )).thenReturn(false);

        // when
        DatabaseResponse result = databaseUpdateService.update(10L, request);

        // then
        assertNotNull(result);
        assertEquals("pmis-prod", result.getDatabaseName());
        assertEquals("운영 업무 데이터베이스", result.getPurpose());
        assertEquals(DatabaseImportance.CRITICAL, result.getImportance());
        assertEquals(DatabaseStatus.ACTIVE, result.getStatus());
        assertEquals("운영 데이터베이스 설명", result.getDescription());
        assertEquals(1L, result.getDatabaseInstanceId());

        verify(databaseRepository).findById(10L);
        verify(databaseRepository).existsByDatabaseInstanceIdAndDatabaseName(
                1L,
                "pmis-prod"
        );
    }

    @Test
    @DisplayName("존재하지 않는 데이터베이스 수정 시 예외가 발생한다")
    void update_notFound() {
        // given
        UpdateDatabaseRequest request = createRequest(
                "pmis",
                "업무 데이터베이스",
                DatabaseImportance.HIGH,
                DatabaseStatus.ACTIVE,
                "설명"
        );

        when(databaseRepository.findById(999L))
                .thenReturn(Optional.empty());

        // when
        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseUpdateService.update(999L, request)
        );

        // then
        assertNotNull(exception);

        verify(databaseRepository).findById(999L);
        verify(databaseRepository, never())
                .existsByDatabaseInstanceIdAndDatabaseName(any(), any());
    }

    @Test
    @DisplayName("동일 인스턴스 내 데이터베이스 이름 중복 시 예외가 발생한다")
    void update_duplicateName() {
        // given
        Database database = createDatabase();

        UpdateDatabaseRequest request = createRequest(
                "existing-db",
                "업무 데이터베이스",
                DatabaseImportance.HIGH,
                DatabaseStatus.ACTIVE,
                "설명"
        );

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        when(databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                1L,
                "existing-db"
        )).thenReturn(true);

        // when
        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseUpdateService.update(10L, request)
        );

        // then
        assertNotNull(exception);
        assertEquals("pmis", database.getDatabaseName());

        verify(databaseRepository).existsByDatabaseInstanceIdAndDatabaseName(
                1L,
                "existing-db"
        );
    }

    @Test
    @DisplayName("기존 데이터베이스 이름을 유지하면 중복 검사를 생략한다")
    void update_sameName() {
        // given
        Database database = createDatabase();

        UpdateDatabaseRequest request = createRequest(
                "pmis",
                "수정된 업무 데이터베이스",
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                "수정된 설명"
        );

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        // when
        DatabaseResponse result = databaseUpdateService.update(10L, request);

        // then
        assertNotNull(result);
        assertEquals("pmis", result.getDatabaseName());
        assertEquals("수정된 업무 데이터베이스", result.getPurpose());
        assertEquals(DatabaseImportance.CRITICAL, result.getImportance());
        assertEquals("수정된 설명", result.getDescription());

        verify(databaseRepository).findById(10L);
        verify(databaseRepository, never())
                .existsByDatabaseInstanceIdAndDatabaseName(any(), any());
    }

    @Test
    @DisplayName("다른 인스턴스에 같은 이름이 있어도 수정할 수 있다")
    void update_sameNameInDifferentInstance() {
        // given
        Database database = createDatabase();

        UpdateDatabaseRequest request = createRequest(
                "shared-db",
                "업무 데이터베이스",
                DatabaseImportance.HIGH,
                DatabaseStatus.ACTIVE,
                "설명"
        );

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        when(databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                1L,
                "shared-db"
        )).thenReturn(false);

        // when
        DatabaseResponse result = databaseUpdateService.update(10L, request);

        // then
        assertNotNull(result);
        assertEquals("shared-db", result.getDatabaseName());
        assertEquals(1L, result.getDatabaseInstanceId());

        verify(databaseRepository).existsByDatabaseInstanceIdAndDatabaseName(
                1L,
                "shared-db"
        );
    }

    @Test
    @DisplayName("RETIRED 데이터베이스를 ACTIVE로 재활성화할 수 없다")
    void update_retiredToActive_throwsBusinessException() {
        // given
        Database database = createDatabase(DatabaseStatus.RETIRED);

        UpdateDatabaseRequest request = createRequest(
                "pmis",
                "수정된 업무 데이터베이스",
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                "수정된 설명"
        );

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        // when
        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseUpdateService.update(10L, request)
        );

        // then
        assertNotNull(exception);
        assertEquals(DatabaseStatus.RETIRED, database.getStatus());
        assertEquals("pmis", database.getDatabaseName());
        assertEquals("기존 업무 데이터베이스", database.getPurpose());
        assertEquals(DatabaseImportance.HIGH, database.getImportance());

        verify(databaseRepository).findById(10L);
        verify(databaseRepository, never())
                .existsByDatabaseInstanceIdAndDatabaseName(any(), any());
    }
}
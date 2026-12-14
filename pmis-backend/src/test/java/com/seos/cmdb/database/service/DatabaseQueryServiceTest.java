
package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.cmdb.database.repository.DatabaseRepository;
import com.seos.common.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseQueryServiceTest {

    @Mock
    private DatabaseRepository databaseRepository;

    @Mock
    private DatabaseInstanceRepository databaseInstanceRepository;

    @InjectMocks
    private DatabaseQueryService databaseQueryService;

    private Database createDatabase() {
        DatabaseInstance databaseInstance = mock(DatabaseInstance.class);

        when(databaseInstance.getId()).thenReturn(1L);
        when(databaseInstance.getInstanceName()).thenReturn("PMIS-DB-INSTANCE");

        Database database = mock(Database.class);

        when(database.getId()).thenReturn(10L);
        when(database.getDatabaseInstance()).thenReturn(databaseInstance);
        when(database.getDatabaseName()).thenReturn("pmis");
        when(database.getPurpose()).thenReturn("PMIS 업무 데이터베이스");
        when(database.getImportance()).thenReturn(DatabaseImportance.CRITICAL);
        when(database.getStatus()).thenReturn(DatabaseStatus.ACTIVE);
        when(database.getDescription()).thenReturn("운영 데이터베이스");

        return database;
    }

    @Test
    @DisplayName("전체 및 복합 조건으로 데이터베이스를 조회한다")
    void search_success() {
        Database database = createDatabase();

        when(databaseRepository.search(
                1L,
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                "pmis")).thenReturn(List.of(database));

        List<DatabaseResponse> result = databaseQueryService.search(
                1L,
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                " pmis ");

        assertEquals(1, result.size());
        assertEquals(10L, result.get(0).getId());
        assertEquals(1L, result.get(0).getDatabaseInstanceId());
        assertEquals("PMIS-DB-INSTANCE", result.get(0).getInstanceName());
        assertEquals("pmis", result.get(0).getDatabaseName());
        assertEquals("PMIS 업무 데이터베이스", result.get(0).getPurpose());
        assertEquals(DatabaseImportance.CRITICAL, result.get(0).getImportance());
        assertEquals(DatabaseStatus.ACTIVE, result.get(0).getStatus());
        assertEquals("운영 데이터베이스", result.get(0).getDescription());

        verify(databaseRepository).search(
                1L,
                DatabaseImportance.CRITICAL,
                DatabaseStatus.ACTIVE,
                "pmis");
    }

    @Test
    @DisplayName("검색 결과가 없으면 빈 목록을 반환한다")
    void search_emptyResult() {
        when(databaseRepository.search(null, null, null, null))
                .thenReturn(List.of());

        List<DatabaseResponse> result = databaseQueryService.search(
                null,
                null,
                null,
                " ");

        assertNotNull(result);
        assertTrue(result.isEmpty());

        verify(databaseRepository).search(null, null, null, null);
    }

    @Test
    @DisplayName("ID 기준으로 데이터베이스를 조회한다")
    void findById_success() {
        Database database = createDatabase();

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        DatabaseResponse result = databaseQueryService.findById(10L);

        assertNotNull(result);
        assertEquals(10L, result.getId());
        assertEquals(1L, result.getDatabaseInstanceId());
        assertEquals("PMIS-DB-INSTANCE", result.getInstanceName());
        assertEquals("pmis", result.getDatabaseName());

        verify(databaseRepository).findById(10L);
    }

    @Test
    @DisplayName("존재하지 않는 데이터베이스 조회 시 예외가 발생한다")
    void findById_notFound() {
        when(databaseRepository.findById(999L))
                .thenReturn(Optional.empty());

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseQueryService.findById(999L));

        assertNotNull(exception);
        verify(databaseRepository).findById(999L);
    }

    @Test
    @DisplayName("인스턴스 ID 기준으로 데이터베이스 목록을 조회한다")
    void findByDatabaseInstanceId_success() {
        Database database = createDatabase();

        when(databaseInstanceRepository.existsById(1L)).thenReturn(true);
        when(databaseRepository
                .findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(1L))
                .thenReturn(List.of(database));

        List<DatabaseResponse> result =
                databaseQueryService.findByDatabaseInstanceId(1L);

        assertEquals(1, result.size());
        assertEquals(10L, result.get(0).getId());
        assertEquals(1L, result.get(0).getDatabaseInstanceId());
        assertEquals("pmis", result.get(0).getDatabaseName());

        verify(databaseInstanceRepository).existsById(1L);
        verify(databaseRepository)
                .findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(1L);
    }

    @Test
    @DisplayName("인스턴스에 등록된 데이터베이스가 없으면 빈 목록을 반환한다")
    void findByDatabaseInstanceId_emptyResult() {
        when(databaseInstanceRepository.existsById(1L)).thenReturn(true);
        when(databaseRepository
                .findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(1L))
                .thenReturn(List.of());

        List<DatabaseResponse> result =
                databaseQueryService.findByDatabaseInstanceId(1L);

        assertNotNull(result);
        assertTrue(result.isEmpty());

        verify(databaseInstanceRepository).existsById(1L);
        verify(databaseRepository)
                .findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(1L);
    }

    @Test
    @DisplayName("존재하지 않는 인스턴스 조회 시 예외가 발생한다")
    void findByDatabaseInstanceId_notFound() {
        when(databaseInstanceRepository.existsById(999L))
                .thenReturn(false);

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseQueryService.findByDatabaseInstanceId(999L));

        assertNotNull(exception);

        verify(databaseInstanceRepository).existsById(999L);
        verify(databaseRepository, never())
                .findAllByDatabaseInstanceIdOrderByDatabaseNameAsc(anyLong());
    }
}

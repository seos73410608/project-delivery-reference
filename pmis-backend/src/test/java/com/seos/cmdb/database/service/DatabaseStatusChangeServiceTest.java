package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.ChangeDatabaseStatusRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.Database;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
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
class DatabaseStatusChangeServiceTest {

    @Mock
    private DatabaseRepository databaseRepository;

    @InjectMocks
    private DatabaseStatusChangeService databaseStatusChangeService;

    private DatabaseInstance createDatabaseInstance() {
        DatabaseInstance instance = DatabaseInstance.builder()
                .instanceName("PMIS-DB-INSTANCE")
                .build();

        ReflectionTestUtils.setField(instance, "id", 1L);

        return instance;
    }

    private Database createDatabase(DatabaseStatus status) {
        return Database.builder()
                .databaseInstance(createDatabaseInstance())
                .databaseName("pmis")
                .purpose("업무 데이터베이스")
                .importance(DatabaseImportance.HIGH)
                .status(status)
                .description("테스트 데이터베이스")
                .build();
    }

    private ChangeDatabaseStatusRequest createRequest(DatabaseStatus status) {
        ChangeDatabaseStatusRequest request = new ChangeDatabaseStatusRequest();

        ReflectionTestUtils.setField(request, "status", status);

        return request;
    }

    @Test
    @DisplayName("ACTIVE 상태에서 INACTIVE로 변경한다")
    void changeStatus_activeToInactive() {
        // given
        Database database = createDatabase(DatabaseStatus.ACTIVE);

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        ChangeDatabaseStatusRequest request =
                createRequest(DatabaseStatus.INACTIVE);

        // when
        DatabaseResponse response =
                databaseStatusChangeService.changeStatus(10L, request);

        // then
        assertNotNull(response);
        assertEquals(DatabaseStatus.INACTIVE, response.getStatus());

        verify(databaseRepository).findById(10L);
    }

    @Test
    @DisplayName("INACTIVE 상태에서 ACTIVE로 복구한다")
    void changeStatus_inactiveToActive() {
        // given
        Database database = createDatabase(DatabaseStatus.INACTIVE);

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        ChangeDatabaseStatusRequest request =
                createRequest(DatabaseStatus.ACTIVE);

        // when
        DatabaseResponse response =
                databaseStatusChangeService.changeStatus(10L, request);

        // then
        assertNotNull(response);
        assertEquals(DatabaseStatus.ACTIVE, response.getStatus());
    }

    @Test
    @DisplayName("ACTIVE 상태에서 RETIRED로 변경한다")
    void changeStatus_activeToRetired() {
        // given
        Database database = createDatabase(DatabaseStatus.ACTIVE);

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        ChangeDatabaseStatusRequest request =
                createRequest(DatabaseStatus.RETIRED);

        // when
        DatabaseResponse response =
                databaseStatusChangeService.changeStatus(10L, request);

        // then
        assertNotNull(response);
        assertEquals(DatabaseStatus.RETIRED, response.getStatus());
    }

    @Test
    @DisplayName("RETIRED 상태에서 ACTIVE로 변경하면 업무 예외가 발생한다")
    void changeStatus_retiredToActive_throwsBusinessException() {
        // given
        Database database = createDatabase(DatabaseStatus.RETIRED);

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        ChangeDatabaseStatusRequest request =
                createRequest(DatabaseStatus.ACTIVE);

        // when
        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseStatusChangeService.changeStatus(10L, request)
        );

        // then
        assertNotNull(exception);
        assertEquals(DatabaseStatus.RETIRED, database.getStatus());
    }

    @Test
    @DisplayName("존재하지 않는 데이터베이스 상태 변경 시 업무 예외가 발생한다")
    void changeStatus_notFound() {
        // given
        when(databaseRepository.findById(999L))
                .thenReturn(Optional.empty());

        ChangeDatabaseStatusRequest request =
                createRequest(DatabaseStatus.INACTIVE);

        // when
        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseStatusChangeService.changeStatus(999L, request)
        );

        // then
        assertNotNull(exception);

        verify(databaseRepository).findById(999L);
    }

    @Test
    @DisplayName("변경할 상태가 null이면 업무 예외가 발생한다")
    void changeStatus_nullStatus() {
        // given
        Database database = createDatabase(DatabaseStatus.ACTIVE);

        when(databaseRepository.findById(10L))
                .thenReturn(Optional.of(database));

        ChangeDatabaseStatusRequest request = createRequest(null);

        // when
        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseStatusChangeService.changeStatus(10L, request)
        );

        // then
        assertNotNull(exception);
        assertEquals(DatabaseStatus.ACTIVE, database.getStatus());
    }
}
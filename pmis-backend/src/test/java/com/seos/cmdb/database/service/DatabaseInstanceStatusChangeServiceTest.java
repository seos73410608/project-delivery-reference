
package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.request.ChangeDatabaseStatusRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.cmdb.database.repository.DatabaseRepository;
import com.seos.common.exception.BusinessException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseInstanceStatusChangeServiceTest {

    @Mock
    private DatabaseInstanceRepository databaseInstanceRepository;

    @Mock
    private DatabaseRepository databaseRepository;

    private DatabaseInstanceStatusChangeService service;

    @BeforeEach
    void setUp() {
        service = new DatabaseInstanceStatusChangeService(
                databaseInstanceRepository,
                databaseRepository
        );
    }

    @Test
    void changeStatus_updatesDatabaseInstanceStatus() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        DatabaseInstanceResponse result =
                service.changeStatus(1L, createRequest(DatabaseStatus.ACTIVE));

        assertEquals(DatabaseStatus.ACTIVE, result.getStatus());

        verify(databaseInstanceRepository).findById(1L);
        verifyNoInteractions(databaseRepository);
    }

    @Test
    void changeStatus_whenInstanceNotFound_throwsBusinessException() {
        when(databaseInstanceRepository.findById(999L))
                .thenReturn(Optional.empty());

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> service.changeStatus(
                        999L,
                        createRequest(DatabaseStatus.ACTIVE)
                )
        );

        assertEquals(
                DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND,
                exception.getErrorCode()
        );

        verifyNoInteractions(databaseRepository);
    }

    @Test
    void changeStatus_whenNonRetiredDatabaseExists_throwsBusinessException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        when(databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                1L,
                DatabaseStatus.RETIRED
        )).thenReturn(true);

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> service.changeStatus(
                        1L,
                        createRequest(DatabaseStatus.RETIRED)
                )
        );

        assertEquals(
                DatabaseErrorCode.DATABASE_INSTANCE_HAS_NON_RETIRED_DATABASES,
                exception.getErrorCode()
        );

        verify(databaseRepository)
                .existsByDatabaseInstanceIdAndStatusNot(
                        1L,
                        DatabaseStatus.RETIRED
                );
    }

    @Test
    void changeStatus_whenAllDatabasesRetired_allowsInstanceRetirement() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        when(databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                1L,
                DatabaseStatus.RETIRED
        )).thenReturn(false);

        DatabaseInstanceResponse result =
                service.changeStatus(
                        1L,
                        createRequest(DatabaseStatus.RETIRED)
                );

        assertEquals(DatabaseStatus.RETIRED, result.getStatus());
    }

    @Test
    void changeStatus_whenNoChildDatabases_allowsInstanceRetirement() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        when(databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                1L,
                DatabaseStatus.RETIRED
        )).thenReturn(false);

        DatabaseInstanceResponse result =
                service.changeStatus(
                        1L,
                        createRequest(DatabaseStatus.RETIRED)
                );

        assertEquals(DatabaseStatus.RETIRED, result.getStatus());
    }

    @Test
    void changeStatus_whenRetiredInstanceReactivated_throwsBusinessException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.RETIRED);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> service.changeStatus(
                        1L,
                        createRequest(DatabaseStatus.ACTIVE)
                )
        );

        assertEquals(
                DatabaseErrorCode.INVALID_DATABASE_STATUS_TRANSITION,
                exception.getErrorCode()
        );

        verifyNoInteractions(databaseRepository);
    }

    private DatabaseInstance createInstance(DatabaseStatus status) {
        return DatabaseInstance.builder()
                .instanceName("PMIS-DB-01")
                .dbmsProduct("PostgreSQL")
                .dbmsVersion("18")
                .environment(CiEnvironment.DEV)
                .importance(DatabaseImportance.LOW)
                .status(status)
                .description("Development database")
                .build();
    }

    private ChangeDatabaseStatusRequest createRequest(DatabaseStatus status) {
        ChangeDatabaseStatusRequest request = new ChangeDatabaseStatusRequest();

        try {
            var field = request.getClass().getDeclaredField("status");
            field.setAccessible(true);
            field.set(request, status);
            return request;
        } catch (ReflectiveOperationException exception) {
            throw new IllegalStateException(exception);
        }
    }
}


package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.request.UpdateDatabaseInstanceRequest;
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
class DatabaseInstanceUpdateServiceTest {

    @Mock
    private DatabaseInstanceRepository databaseInstanceRepository;

    @Mock
    private DatabaseRepository databaseRepository;

    private DatabaseInstanceUpdateService databaseInstanceUpdateService;

    @BeforeEach
    void setUp() {
        databaseInstanceUpdateService =
                new DatabaseInstanceUpdateService(
                        databaseInstanceRepository,
                        databaseRepository
                );
    }

    @Test
    void update_updatesDatabaseInstanceDetails() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        UpdateDatabaseInstanceRequest request =
                createUpdateRequest(DatabaseStatus.ACTIVE);

        DatabaseInstanceResponse result =
                databaseInstanceUpdateService.update(1L, request);

        assertEquals("PMIS-DB-02", result.getInstanceName());
        assertEquals("PostgreSQL", result.getDbmsProduct());
        assertEquals("19", result.getDbmsVersion());
        assertEquals(CiEnvironment.PROD, result.getEnvironment());
        assertEquals(DatabaseImportance.CRITICAL, result.getImportance());
        assertEquals(DatabaseStatus.ACTIVE, result.getStatus());
        assertEquals("Production database", result.getDescription());

        verify(databaseInstanceRepository).findById(1L);
        verifyNoInteractions(databaseRepository);
    }

    @Test
    void update_preservesUnchangedOptionalCiConnection() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        DatabaseInstanceResponse result =
                databaseInstanceUpdateService.update(
                        1L,
                        createUpdateRequest(DatabaseStatus.ACTIVE)
                );

        assertNull(result.getCiId());
        verifyNoInteractions(databaseRepository);
    }

    @Test
    void update_whenInstanceNotFound_throwsBusinessException() {
        when(databaseInstanceRepository.findById(999L))
                .thenReturn(Optional.empty());

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseInstanceUpdateService.update(
                        999L,
                        createUpdateRequest(DatabaseStatus.ACTIVE)
                )
        );

        assertEquals(
                DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND,
                exception.getErrorCode()
        );

        verify(databaseInstanceRepository).findById(999L);
        verifyNoInteractions(databaseRepository);
    }

    @Test
    void update_whenRetiredInstanceReactivated_throwsBusinessException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.RETIRED);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseInstanceUpdateService.update(
                        1L,
                        createUpdateRequest(DatabaseStatus.ACTIVE)
                )
        );

        assertEquals(
                DatabaseErrorCode.INVALID_DATABASE_STATUS_TRANSITION,
                exception.getErrorCode()
        );

        verifyNoInteractions(databaseRepository);
    }

    @Test
    void update_whenNonRetiredDatabaseExists_throwsBusinessException() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        when(databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                1L,
                DatabaseStatus.RETIRED
        )).thenReturn(true);

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseInstanceUpdateService.update(
                        1L,
                        createUpdateRequest(DatabaseStatus.RETIRED)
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
    void update_whenAllDatabasesRetired_allowsInstanceRetirement() {
        DatabaseInstance instance = createInstance(DatabaseStatus.ACTIVE);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        when(databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                1L,
                DatabaseStatus.RETIRED
        )).thenReturn(false);

        DatabaseInstanceResponse result =
                databaseInstanceUpdateService.update(
                        1L,
                        createUpdateRequest(DatabaseStatus.RETIRED)
                );

        assertEquals(DatabaseStatus.RETIRED, result.getStatus());
    }

    @Test
    void update_whenNoChildDatabases_allowsInstanceRetirement() {
        DatabaseInstance instance = createInstance(DatabaseStatus.PLANNED);

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        when(databaseRepository.existsByDatabaseInstanceIdAndStatusNot(
                1L,
                DatabaseStatus.RETIRED
        )).thenReturn(false);

        DatabaseInstanceResponse result =
                databaseInstanceUpdateService.update(
                        1L,
                        createUpdateRequest(DatabaseStatus.RETIRED)
                );

        assertEquals(DatabaseStatus.RETIRED, result.getStatus());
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

    private UpdateDatabaseInstanceRequest createUpdateRequest(
            DatabaseStatus status
    ) {
        UpdateDatabaseInstanceRequest request =
                new UpdateDatabaseInstanceRequest();

        try {
            setField(request, "instanceName", "PMIS-DB-02");
            setField(request, "dbmsProduct", "PostgreSQL");
            setField(request, "dbmsVersion", "19");
            setField(request, "environment", CiEnvironment.PROD);
            setField(request, "importance", DatabaseImportance.CRITICAL);
            setField(request, "status", status);
            setField(request, "description", "Production database");

            return request;
        } catch (ReflectiveOperationException exception) {
            throw new IllegalStateException(exception);
        }
    }

    private void setField(
            Object target,
            String fieldName,
            Object value
    ) throws ReflectiveOperationException {
        var field = target.getClass().getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(target, value);
    }
}

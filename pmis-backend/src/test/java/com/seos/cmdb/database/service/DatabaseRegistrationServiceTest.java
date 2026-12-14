package com.seos.cmdb.database.service;

import com.seos.cmdb.database.dto.request.CreateDatabaseRequest;
import com.seos.cmdb.database.dto.response.DatabaseResponse;
import com.seos.cmdb.database.entity.Database;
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
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseRegistrationServiceTest {

    @Mock
    private DatabaseInstanceRepository databaseInstanceRepository;

    @Mock
    private DatabaseRepository databaseRepository;

    private DatabaseRegistrationService databaseRegistrationService;

    @BeforeEach
    void setUp() {
        databaseRegistrationService = new DatabaseRegistrationService(
                databaseInstanceRepository,
                databaseRepository
        );
    }

    @Test
    void register_데이터베이스를_정상적으로_등록한다() {
        DatabaseInstance instance = createInstance();

        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));
        when(databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                1L, "pmis"))
                .thenReturn(false);
        when(databaseRepository.save(any(Database.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        DatabaseResponse result = databaseRegistrationService.register(
                1L,
                createRequest("pmis")
        );

        assertEquals("pmis", result.getDatabaseName());
        assertEquals("PMIS Database", result.getPurpose());
        assertEquals(DatabaseImportance.CRITICAL, result.getImportance());
        assertEquals(DatabaseStatus.ACTIVE, result.getStatus());
        assertEquals("Production database", result.getDescription());

        verify(databaseInstanceRepository).findById(1L);
        verify(databaseRepository).existsByDatabaseInstanceIdAndDatabaseName(
                1L, "pmis"
        );
        verify(databaseRepository).save(any(Database.class));
    }

    @Test
    void register_인스턴스가_존재하지_않으면_예외가_발생한다() {
        when(databaseInstanceRepository.findById(999L))
                .thenReturn(Optional.empty());

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseRegistrationService.register(
                        999L,
                        createRequest("pmis")
                )
        );

        assertEquals(
                DatabaseErrorCode.DATABASE_INSTANCE_NOT_FOUND,
                exception.getErrorCode()
        );

        verify(databaseRepository, never()).save(any(Database.class));
    }

    @Test
    void register_동일_인스턴스에_같은_이름이_있으면_예외가_발생한다() {
        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(createInstance()));
        when(databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                1L, "pmis"))
                .thenReturn(true);

        BusinessException exception = assertThrows(
                BusinessException.class,
                () -> databaseRegistrationService.register(
                        1L,
                        createRequest("pmis")
                )
        );

        assertEquals(
                DatabaseErrorCode.DATABASE_NAME_DUPLICATED,
                exception.getErrorCode()
        );

        verify(databaseRepository, never()).save(any(Database.class));
    }

    @Test
    void register_다른_인스턴스에서는_같은_이름을_등록할_수_있다() {
        DatabaseInstance anotherInstance = createInstance();

        when(databaseInstanceRepository.findById(2L))
                .thenReturn(Optional.of(anotherInstance));
        when(databaseRepository.existsByDatabaseInstanceIdAndDatabaseName(
                2L, "pmis"))
                .thenReturn(false);
        when(databaseRepository.save(any(Database.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        DatabaseResponse result = databaseRegistrationService.register(
                2L,
                createRequest("pmis")
        );

        assertEquals("pmis", result.getDatabaseName());

        verify(databaseRepository).existsByDatabaseInstanceIdAndDatabaseName(
                2L, "pmis"
        );
        verify(databaseRepository).save(any(Database.class));
    }

    private DatabaseInstance createInstance() {
        return DatabaseInstance.builder()
                .instanceName("PMIS-DB-01")
                .dbmsProduct("PostgreSQL")
                .dbmsVersion("18")
                .importance(DatabaseImportance.HIGH)
                .status(DatabaseStatus.ACTIVE)
                .description("Production instance")
                .build();
    }

    private CreateDatabaseRequest createRequest(String databaseName) {
        CreateDatabaseRequest request = new CreateDatabaseRequest();

        try {
            setField(request, "databaseName", databaseName);
            setField(request, "purpose", "PMIS Database");
            setField(request, "importance", DatabaseImportance.CRITICAL);
            setField(request, "status", DatabaseStatus.ACTIVE);
            setField(request, "description", "Production database");

            return request;
        } catch (ReflectiveOperationException exception) {
            throw new IllegalStateException(exception);
        }
    }

    private void setField(Object target, String fieldName, Object value)
            throws ReflectiveOperationException {
        var field = target.getClass().getDeclaredField(fieldName);
        field.setAccessible(true);
        field.set(target, value);
    }
}
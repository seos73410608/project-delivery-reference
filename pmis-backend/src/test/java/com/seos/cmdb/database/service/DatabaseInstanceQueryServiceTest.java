package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseInstanceQueryServiceTest {

    @Mock
    private DatabaseInstanceRepository databaseInstanceRepository;

    private DatabaseInstanceQueryService databaseInstanceQueryService;

    @BeforeEach
    void setUp() {
        databaseInstanceQueryService =
                new DatabaseInstanceQueryService(databaseInstanceRepository);
    }

    @Test
    void findAll_returnsDatabaseInstanceResponses() {
        DatabaseInstance instance = createInstance();
        when(databaseInstanceRepository.findAll()).thenReturn(List.of(instance));

        List<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.findAll();

        assertEquals(1, result.size());
        assertEquals("PMIS-DB-01", result.get(0).getInstanceName());
        assertEquals("PostgreSQL", result.get(0).getDbmsProduct());
        assertNull(result.get(0).getCiId());

        verify(databaseInstanceRepository).findAll();
    }

    @Test
    void findById_returnsDatabaseInstanceResponse() {
        DatabaseInstance instance = createInstance();
        when(databaseInstanceRepository.findById(1L))
                .thenReturn(Optional.of(instance));

        Optional<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.findById(1L);

        assertTrue(result.isPresent());
        assertEquals("PMIS-DB-01", result.get().getInstanceName());

        verify(databaseInstanceRepository).findById(1L);
    }

    @Test
    void findByConfigurationItemId_returnsDatabaseInstanceResponse() {
        DatabaseInstance instance = createInstance();
        when(databaseInstanceRepository.findByConfigurationItemId(10L))
                .thenReturn(Optional.of(instance));

        Optional<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.findByConfigurationItemId(10L);

        assertTrue(result.isPresent());
        assertEquals("PMIS-DB-01", result.get().getInstanceName());

        verify(databaseInstanceRepository).findByConfigurationItemId(10L);
    }

    @Test
    void findByEnvironment_returnsDatabaseInstanceResponses() {
        DatabaseInstance instance = createInstance();
        when(databaseInstanceRepository
                .findAllByEnvironmentOrderByInstanceNameAsc(CiEnvironment.DEV))
                .thenReturn(List.of(instance));

        List<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.findByEnvironment(CiEnvironment.DEV);

        assertEquals(1, result.size());
        assertEquals(CiEnvironment.DEV, result.get(0).getEnvironment());

        verify(databaseInstanceRepository)
                .findAllByEnvironmentOrderByInstanceNameAsc(CiEnvironment.DEV);
    }

    @Test
    void findByStatus_returnsDatabaseInstanceResponses() {
        DatabaseInstance instance = createInstance();
        when(databaseInstanceRepository
                .findAllByStatusOrderByInstanceNameAsc(DatabaseStatus.ACTIVE))
                .thenReturn(List.of(instance));

        List<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.findByStatus(DatabaseStatus.ACTIVE);

        assertEquals(1, result.size());
        assertEquals(DatabaseStatus.ACTIVE, result.get(0).getStatus());

        verify(databaseInstanceRepository)
                .findAllByStatusOrderByInstanceNameAsc(DatabaseStatus.ACTIVE);
    }

    @Test
    void searchByInstanceName_returnsDatabaseInstanceResponses() {
        DatabaseInstance instance = createInstance();
        when(databaseInstanceRepository
                .findAllByInstanceNameContainingIgnoreCaseOrderByInstanceNameAsc("PMIS"))
                .thenReturn(List.of(instance));

        List<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.searchByInstanceName("PMIS");

        assertEquals(1, result.size());
        assertEquals("PMIS-DB-01", result.get(0).getInstanceName());

        verify(databaseInstanceRepository)
                .findAllByInstanceNameContainingIgnoreCaseOrderByInstanceNameAsc("PMIS");
    }

    private DatabaseInstance createInstance() {
        return DatabaseInstance.builder()
                .instanceName("PMIS-DB-01")
                .dbmsProduct("PostgreSQL")
                .dbmsVersion("18")
                .environment(CiEnvironment.DEV)
                .importance(DatabaseImportance.HIGH)
                .status(DatabaseStatus.ACTIVE)
                .description("PMIS development database")
                .build();
    }
}
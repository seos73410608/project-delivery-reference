
package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.database.dto.request.SearchDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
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

    @Test
    void search_usesDefaultPagingAndSorting() {
        DatabaseInstance instance = createInstance();

        when(databaseInstanceRepository.findAll(
                any(Specification.class),
                any(Pageable.class)
        )).thenReturn(new PageImpl<>(List.of(instance)));

        SearchDatabaseInstanceRequest request =
                new SearchDatabaseInstanceRequest();

        Page<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.search(request);

        assertEquals(1, result.getContent().size());
        assertEquals("PMIS-DB-01", result.getContent().get(0).getInstanceName());

        ArgumentCaptor<Pageable> pageableCaptor =
                ArgumentCaptor.forClass(Pageable.class);

        verify(databaseInstanceRepository).findAll(
                any(Specification.class),
                pageableCaptor.capture()
        );

        Pageable pageable = pageableCaptor.getValue();

        assertEquals(0, pageable.getPageNumber());
        assertEquals(20, pageable.getPageSize());
        assertEquals(
                Sort.Direction.ASC,
                pageable.getSort().getOrderFor("instanceName").getDirection()
        );
    }

    @Test
    void search_appliesCombinedConditionsAndCustomPaging() {
        DatabaseInstance instance = createInstance();

        when(databaseInstanceRepository.findAll(
                any(Specification.class),
                any(Pageable.class)
        )).thenReturn(new PageImpl<>(List.of(instance)));

        SearchDatabaseInstanceRequest request =
                new SearchDatabaseInstanceRequest();

        request.setKeyword("PMIS");
        request.setEnvironment(CiEnvironment.DEV);
        request.setStatus(DatabaseStatus.ACTIVE);
        request.setPage(2);
        request.setSize(5);
        request.setSortBy("instanceName");
        request.setDirection("DESC");

        Page<DatabaseInstanceResponse> result =
                databaseInstanceQueryService.search(request);

        assertEquals(1, result.getContent().size());

        ArgumentCaptor<Specification<DatabaseInstance>> specificationCaptor =
                ArgumentCaptor.forClass(Specification.class);
        ArgumentCaptor<Pageable> pageableCaptor =
                ArgumentCaptor.forClass(Pageable.class);

        verify(databaseInstanceRepository).findAll(
                specificationCaptor.capture(),
                pageableCaptor.capture()
        );

        assertNotNull(specificationCaptor.getValue());

        Pageable pageable = pageableCaptor.getValue();

        assertEquals(2, pageable.getPageNumber());
        assertEquals(5, pageable.getPageSize());
        assertEquals(
                Sort.Direction.DESC,
                pageable.getSort().getOrderFor("instanceName").getDirection()
        );
    }

    @Test
    void search_rejectsInvalidPageSize() {
        SearchDatabaseInstanceRequest request =
                new SearchDatabaseInstanceRequest();

        request.setSize(0);

        assertThrows(
                IllegalArgumentException.class,
                () -> databaseInstanceQueryService.search(request)
        );

        verifyNoInteractions(databaseInstanceRepository);
    }

    @Test
    void search_rejectsUnsupportedSortField() {
        SearchDatabaseInstanceRequest request =
                new SearchDatabaseInstanceRequest();

        request.setSortBy("unsupportedField");

        assertThrows(
                IllegalArgumentException.class,
                () -> databaseInstanceQueryService.search(request)
        );

        verifyNoInteractions(databaseInstanceRepository);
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

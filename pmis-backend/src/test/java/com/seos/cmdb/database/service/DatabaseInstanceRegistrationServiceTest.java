
package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiEnvironment;
import com.seos.cmdb.ci.entity.CiStatus;
import com.seos.cmdb.ci.entity.CiType;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.service.ConfigurationItemCreationService;
import com.seos.cmdb.ci.service.ConfigurationItemValidationService;
import com.seos.cmdb.database.dto.request.CreateDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceRegistrationResponse;
import com.seos.cmdb.database.entity.DatabaseImportance;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.entity.DatabaseStatus;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.common.exception.BusinessException;
import com.seos.pmis.user.entity.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DatabaseInstanceRegistrationServiceTest {

    @Mock
    private DatabaseInstanceRepository databaseInstanceRepository;

    @Mock
    private DatabaseInstanceCiValidationService databaseInstanceCiValidationService;

    @Mock
    private ConfigurationItemCreationService configurationItemCreationService;

    @Mock
    private ConfigurationItemValidationService configurationItemValidationService;

    @InjectMocks
    private DatabaseInstanceRegistrationService databaseInstanceRegistrationService;

    private CreateDatabaseInstanceRequest request;

    @BeforeEach
    void setUp() {
        request = new CreateDatabaseInstanceRequest();

        ReflectionTestUtils.setField(request, "instanceName", "PMIS-DB-01");
        ReflectionTestUtils.setField(request, "dbmsProduct", "PostgreSQL");
        ReflectionTestUtils.setField(request, "dbmsVersion", "18.6");
        ReflectionTestUtils.setField(request, "environment", CiEnvironment.PROD);
        ReflectionTestUtils.setField(request, "importance", DatabaseImportance.CRITICAL);
        ReflectionTestUtils.setField(request, "status", DatabaseStatus.ACTIVE);
        ReflectionTestUtils.setField(request, "description", "운영 데이터베이스 인스턴스");
    }

    @Test
    void register_withoutCi_savesDatabaseInstance() {
        when(databaseInstanceRepository.save(any(DatabaseInstance.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        DatabaseInstanceRegistrationResponse response =
                databaseInstanceRegistrationService.register(request);

        assertThat(response).isNotNull();
        assertThat(response.getInstanceName()).isEqualTo("PMIS-DB-01");
        assertThat(response.getDbmsProduct()).isEqualTo("PostgreSQL");
        assertThat(response.getEnvironment()).isEqualTo(CiEnvironment.PROD);
        assertThat(response.getImportance()).isEqualTo(DatabaseImportance.CRITICAL);
        assertThat(response.getStatus()).isEqualTo(DatabaseStatus.ACTIVE);
        assertThat(response.getCiId()).isNull();

        verify(databaseInstanceCiValidationService)
                .validateRegistrationRequest(request);
        verify(databaseInstanceRepository).save(any(DatabaseInstance.class));
        verifyNoInteractions(configurationItemCreationService);
    }

    @Test
    void register_withExistingCi_connectsExistingDatabaseCi() {
        ConfigurationItem ci = createDatabaseCi(100L);

        ReflectionTestUtils.setField(request, "ciId", 100L);

        when(databaseInstanceCiValidationService.resolveDatabaseCi(100L))
                .thenReturn(ci);

        when(databaseInstanceRepository.save(any(DatabaseInstance.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        DatabaseInstanceRegistrationResponse response =
                databaseInstanceRegistrationService.register(request);

        assertThat(response).isNotNull();
        assertThat(response.getInstanceName()).isEqualTo("PMIS-DB-01");
        assertThat(response.getCiId()).isEqualTo(100L);
        assertThat(response.getCiCode()).isEqualTo("CI-000100");
        assertThat(response.getCiName()).isEqualTo("PMIS Database CI");
        assertThat(response.getCiTypeCode()).isEqualTo("DATABASE");

        verify(databaseInstanceCiValidationService)
                .validateRegistrationRequest(request);
        verify(databaseInstanceCiValidationService)
                .resolveDatabaseCi(100L);
        verify(databaseInstanceRepository).save(any(DatabaseInstance.class));
        verifyNoInteractions(configurationItemCreationService);
    }

    @Test
    void register_withNewCi_createsAndConnectsDatabaseCi() {
        CiType ciType = createDatabaseCiType();
        User manager = mock(User.class);
        ConfigurationItem ci = createDatabaseCi(200L);

        ReflectionTestUtils.setField(request, "ciName", "PMIS Database CI");
        ReflectionTestUtils.setField(request, "ciTypeId", 10L);
        ReflectionTestUtils.setField(request, "managerId", 20L);
        ReflectionTestUtils.setField(request, "location", "Seoul");
        ReflectionTestUtils.setField(request, "ciDescription", "Database CI");

        when(databaseInstanceCiValidationService.resolveDatabaseCiType(10L))
                .thenReturn(ciType);
        when(configurationItemValidationService.resolveManager(20L))
                .thenReturn(manager);
        when(configurationItemCreationService.create(
                "PMIS Database CI",
                ciType,
                CiEnvironment.PROD,
                manager,
                "Seoul",
                "Database CI"
        )).thenReturn(ci);

        when(databaseInstanceRepository.save(any(DatabaseInstance.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        DatabaseInstanceRegistrationResponse response =
                databaseInstanceRegistrationService.register(request);

        assertThat(response).isNotNull();
        assertThat(response.getInstanceName()).isEqualTo("PMIS-DB-01");
        assertThat(response.getCiId()).isEqualTo(200L);
        assertThat(response.getCiTypeCode()).isEqualTo("DATABASE");

        verify(databaseInstanceCiValidationService)
                .validateRegistrationRequest(request);
        verify(databaseInstanceCiValidationService)
                .resolveDatabaseCiType(10L);
        verify(configurationItemValidationService)
                .resolveManager(20L);
        verify(configurationItemCreationService)
                .create(
                        "PMIS Database CI",
                        ciType,
                        CiEnvironment.PROD,
                        manager,
                        "Seoul",
                        "Database CI"
                );
        verify(databaseInstanceRepository).save(any(DatabaseInstance.class));
    }

    @Test
    void register_whenCiRequestIsInvalid_throwsExceptionWithoutSaving() {
        doThrow(new BusinessException(DatabaseErrorCode.DATABASE_CI_CONNECTION_CONFLICT))
                .when(databaseInstanceCiValidationService)
                .validateRegistrationRequest(request);

        assertThatThrownBy(
                () -> databaseInstanceRegistrationService.register(request)
        ).isInstanceOf(BusinessException.class);

        verify(databaseInstanceCiValidationService)
                .validateRegistrationRequest(request);
        verifyNoInteractions(databaseInstanceRepository);
        verifyNoInteractions(configurationItemCreationService);
    }

    private ConfigurationItem createDatabaseCi(Long id) {
        ConfigurationItem ci = ConfigurationItem.builder()
                .ciCode("CI-%06d".formatted(id))
                .ciName("PMIS Database CI")
                .ciType(createDatabaseCiType())
                .environment(CiEnvironment.PROD)
                .status(CiStatus.ACTIVE)
                .build();

        ReflectionTestUtils.setField(ci, "id", id);

        return ci;
    }

    private CiType createDatabaseCiType() {
        CiType ciType = CiType.builder()
                .code("DATABASE")
                .name("데이터베이스")
                .build();

        ReflectionTestUtils.setField(ciType, "id", 10L);

        return ciType;
    }
}

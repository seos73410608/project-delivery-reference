
package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiType;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.service.ConfigurationItemCreationService;
import com.seos.cmdb.ci.service.ConfigurationItemValidationService;
import com.seos.cmdb.database.dto.request.CreateDatabaseInstanceRequest;
import com.seos.cmdb.database.dto.response.DatabaseInstanceRegistrationResponse;
import com.seos.cmdb.database.entity.DatabaseInstance;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.pmis.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DatabaseInstanceRegistrationService {

    private final DatabaseInstanceRepository databaseInstanceRepository;
    private final DatabaseInstanceCiValidationService databaseInstanceCiValidationService;
    private final ConfigurationItemCreationService configurationItemCreationService;
    private final ConfigurationItemValidationService configurationItemValidationService;

    /**
     * 데이터베이스 인스턴스 등록
     *
     * 지원 방식:
     * 1. CI 없이 인스턴스만 등록
     * 2. 기존 DATABASE CI 연결
     * 3. 신규 DATABASE CI 생성 후 연결
     */
    @Transactional
    public DatabaseInstanceRegistrationResponse register(
            CreateDatabaseInstanceRequest request
    ) {

        // CI 연결 요청 조합 검증
        databaseInstanceCiValidationService.validateRegistrationRequest(request);

        ConfigurationItem configurationItem = null;

        // 기존 CI 연결
        if (request.getCiId() != null) {
            configurationItem =
                    databaseInstanceCiValidationService.resolveDatabaseCi(
                            request.getCiId()
                    );
        }

        // 신규 CI 생성
        else if (request.getCiName() != null
                && !request.getCiName().isBlank()
                && request.getCiTypeId() != null) {

            CiType ciType =
                    databaseInstanceCiValidationService.resolveDatabaseCiType(
                            request.getCiTypeId()
                    );

            User manager =
                    configurationItemValidationService.resolveManager(
                            request.getManagerId()
                    );

            configurationItem = configurationItemCreationService.create(
                    request.getCiName(),
                    ciType,
                    request.getEnvironment(),
                    manager,
                    request.getLocation(),
                    request.getCiDescription()
            );
        }

        // DatabaseInstance 생성
        DatabaseInstance databaseInstance = DatabaseInstance.builder()
                .configurationItem(configurationItem)
                .instanceName(request.getInstanceName())
                .dbmsProduct(request.getDbmsProduct())
                .dbmsVersion(request.getDbmsVersion())
                .environment(request.getEnvironment())
                .importance(request.getImportance())
                .status(request.getStatus())
                .description(request.getDescription())
                .build();

        DatabaseInstance saved =
                databaseInstanceRepository.save(databaseInstance);

        // 트랜잭션 내부에서 응답 DTO 변환
        return DatabaseInstanceRegistrationResponse.from(saved);
    }
}

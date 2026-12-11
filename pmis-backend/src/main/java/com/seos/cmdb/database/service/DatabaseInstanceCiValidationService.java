package com.seos.cmdb.database.service;

import com.seos.cmdb.ci.entity.CiType;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.cmdb.ci.service.ConfigurationItemValidationService;
import com.seos.cmdb.database.dto.request.CreateDatabaseInstanceRequest;
import com.seos.cmdb.database.exception.DatabaseErrorCode;
import com.seos.cmdb.database.repository.DatabaseInstanceRepository;
import com.seos.common.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DatabaseInstanceCiValidationService {

    private static final String DATABASE_CI_TYPE_CODE = "DATABASE";

    private final ConfigurationItemRepository configurationItemRepository;
    private final DatabaseInstanceRepository databaseInstanceRepository;
    private final ConfigurationItemValidationService configurationItemValidationService;

    /**
     * 기존 DATABASE 유형 CI 조회 및 연결 검증
     */
    public ConfigurationItem resolveDatabaseCi(Long ciId) {

        ConfigurationItem ci = configurationItemRepository.findById(ciId)
                .orElseThrow(() -> new BusinessException(
                        ConfigurationItemErrorCode.CI_NOT_FOUND
                ));

        CiType assignableCiType =
                configurationItemValidationService.resolveAssignableCiType(
                        ci.getCiType().getId()
                );

        if (!DATABASE_CI_TYPE_CODE.equals(assignableCiType.getCode())) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_CI_TYPE_REQUIRED
            );
        }

        validateNotAlreadyConnected(ciId);

        return ci;
    }

    /**
     * CI가 다른 데이터베이스 인스턴스에 이미 연결되어 있는지 검증
     */
    public void validateNotAlreadyConnected(Long ciId) {

        if (databaseInstanceRepository.findByConfigurationItemId(ciId).isPresent()) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_INSTANCE_CI_ALREADY_CONNECTED
            );
        }
    }

    /**
     * 신규 CI 생성 요청의 유형 검증
     */
    public CiType resolveDatabaseCiType(Long ciTypeId) {

        CiType ciType =
                configurationItemValidationService.resolveAssignableCiType(ciTypeId);

        if (!DATABASE_CI_TYPE_CODE.equals(ciType.getCode())) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_CI_TYPE_REQUIRED
            );
        }

        return ciType;
    }

    /**
     * DatabaseInstance 등록 요청의 CI 연결 방식 검증
     *
     * 지원 방식:
     * 1. CI 없이 인스턴스만 등록
     * 2. 기존 DATABASE CI 연결
     * 3. 신규 DATABASE CI 생성 후 연결
     */
    public void validateRegistrationRequest(
            CreateDatabaseInstanceRequest request
    ) {
        boolean hasExistingCi = request.getCiId() != null;
        boolean hasCiName = hasText(request.getCiName());
        boolean hasCiTypeId = request.getCiTypeId() != null;

        boolean hasNewCiInformation = hasCiName || hasCiTypeId;

        // 기존 CI와 신규 CI 생성 정보 동시 요청 방지
        if (hasExistingCi && hasNewCiInformation) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_CI_CONNECTION_CONFLICT
            );
        }

        // 신규 CI 생성 정보는 이름과 유형이 모두 있어야 함
        if (hasCiName != hasCiTypeId) {
            throw new BusinessException(
                    DatabaseErrorCode.DATABASE_CI_CONNECTION_CONFLICT
            );
        }
    }

    /**
     * 문자열 입력 여부 확인
     */
    private boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
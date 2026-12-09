
package com.seos.cmdb.relationship.service;

import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.cmdb.relationship.dto.request.CreateCiRelationshipRequest;
import com.seos.cmdb.relationship.dto.request.CreateCiRelationshipTypeRequest;
import com.seos.cmdb.relationship.dto.request.UpdateCiRelationshipRequest;
import com.seos.cmdb.relationship.dto.request.UpdateCiRelationshipTypeRequest;
import com.seos.cmdb.relationship.dto.response.CiRelationshipResponse;
import com.seos.cmdb.relationship.dto.response.CiRelationshipTypeResponse;
import com.seos.cmdb.relationship.entity.CiRelationship;
import com.seos.cmdb.relationship.entity.CiRelationshipType;
import com.seos.cmdb.relationship.entity.RelationshipDirection;
import com.seos.cmdb.relationship.entity.RelationshipStatus;
import com.seos.cmdb.relationship.exception.CiRelationshipErrorCode;
import com.seos.cmdb.relationship.mapper.CiRelationshipMapper;
import com.seos.cmdb.relationship.repository.CiRelationshipRepository;
import com.seos.cmdb.relationship.repository.CiRelationshipTypeRepository;
import com.seos.common.exception.BusinessException;
import com.seos.common.exception.code.CommonErrorCode;
import com.seos.pmis.auth.security.principal.UserPrincipal;
import com.seos.pmis.user.entity.User;
import com.seos.pmis.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CiRelationshipService {

    private final CiRelationshipRepository relationshipRepository;
    private final CiRelationshipTypeRepository relationshipTypeRepository;
    private final ConfigurationItemRepository configurationItemRepository;
    private final UserRepository userRepository;
    private final CiRelationshipMapper relationshipMapper;

    /**
     * CI 관계 생성
     *
     * 동일한 ACTIVE 관계가 존재하면 기존 데이터를 반환한다.
     * 활성 관계가 없으면 새로운 이력 행을 생성한다.
     */
    @Transactional
    public CiRelationshipResponse create(
            Long sourceCiId,
            CreateCiRelationshipRequest request
    ) {
        ConfigurationItem sourceCi = findCi(sourceCiId);
        ConfigurationItem targetCi = findCi(request.getTargetCiId());

        if (sourceCiId.equals(request.getTargetCiId())) {
            throw new BusinessException(
                    CiRelationshipErrorCode.RELATIONSHIP_SELF_REFERENCE
            );
        }

        CiRelationshipType relationshipType =
                findRelationshipType(request.getRelationshipTypeId());

        return relationshipRepository
                .findBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdAndEffectiveToIsNull(
                        sourceCiId,
                        request.getTargetCiId(),
                        request.getRelationshipTypeId()
                )
                .map(relationshipMapper::toResponse)
                .orElseGet(() -> {
                    validateRelationshipTypeEnabled(relationshipType);

                    CiRelationship relationship = CiRelationship.builder()
                            .sourceCi(sourceCi)
                            .targetCi(targetCi)
                            .relationshipType(relationshipType)
                            .description(request.getDescription())
                            .build();

                    return relationshipMapper.toResponse(
                            relationshipRepository.save(relationship)
                    );
                });
    }

    /**
     * CI 관계 단건 조회
     */
    public CiRelationshipResponse getById(Long relationshipId) {
        return relationshipMapper.toResponse(
                findRelationship(relationshipId)
        );
    }

    /**
     * CI 관계 전체 이력 조회
     */
    public List<CiRelationshipResponse> getHistory(Long relationshipId) {
        CiRelationship relationship = findRelationship(relationshipId);

        return relationshipRepository
                .findAllBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdOrderByEffectiveFromDesc(
                        relationship.getSourceCi().getId(),
                        relationship.getTargetCi().getId(),
                        relationship.getRelationshipType().getId()
                )
                .stream()
                .map(relationshipMapper::toResponse)
                .toList();
    }

    /**
     * 특정 CI의 관계 목록 조회
     */
    public List<CiRelationshipResponse> getAllForCi(
            Long ciId,
            RelationshipDirection direction,
            RelationshipStatus status,
            Long relationshipTypeId
    ) {
        findCi(ciId);

        if (direction == null) {
            throw new BusinessException(
                    CiRelationshipErrorCode.RELATIONSHIP_INVALID_DIRECTION
            );
        }

        boolean includeOutgoing =
                direction == RelationshipDirection.OUTGOING
                        || direction == RelationshipDirection.ALL;

        boolean includeIncoming =
                direction == RelationshipDirection.INCOMING
                        || direction == RelationshipDirection.ALL;

        return relationshipRepository.findAllForCi(
                        ciId,
                        includeOutgoing,
                        includeIncoming,
                        status,
                        relationshipTypeId
                )
                .stream()
                .map(relationshipMapper::toResponse)
                .toList();
    }

    /**
     * CI 관계 설명 수정
     */
    @Transactional
    public CiRelationshipResponse update(
            Long relationshipId,
            UpdateCiRelationshipRequest request
    ) {
        CiRelationship relationship = findRelationship(relationshipId);

        relationship.updateDescription(request.getDescription());

        return relationshipMapper.toResponse(relationship);
    }

    /**
     * CI 관계 비활성화
     */
    @Transactional
    public CiRelationshipResponse deactivate(
            Long relationshipId,
            String reason
    ) {
        CiRelationship relationship = findRelationship(relationshipId);
        User actor = getCurrentUser();

        relationship.deactivate(actor, reason);

        return relationshipMapper.toResponse(relationship);
    }

    /**
     * Relationship Type 생성
     */
    @Transactional
    public CiRelationshipTypeResponse createRelationshipType(
            CreateCiRelationshipTypeRequest request
    ) {
        if (relationshipTypeRepository.existsByCode(request.getCode())) {
            throw new BusinessException(
                    CiRelationshipErrorCode.RELATIONSHIP_TYPE_CODE_DUPLICATE
            );
        }

        CiRelationshipType relationshipType = CiRelationshipType.builder()
                .code(request.getCode())
                .name(request.getName())
                .description(request.getDescription())
                .enabled(true)
                .sortOrder(request.getSortOrder())
                .build();

        return relationshipMapper.toTypeResponse(
                relationshipTypeRepository.save(relationshipType)
        );
    }

    /**
     * Relationship Type 수정
     *
     * 코드와 기존 관계 참조는 변경하지 않는다.
     */
    @Transactional
    public CiRelationshipTypeResponse updateRelationshipType(
            Long relationshipTypeId,
            UpdateCiRelationshipTypeRequest request
    ) {
        CiRelationshipType relationshipType =
                findRelationshipType(relationshipTypeId);

        relationshipType.update(
                request.getName(),
                request.getDescription(),
                request.getSortOrder()
        );

        return relationshipMapper.toTypeResponse(relationshipType);
    }

    /**
     * Relationship Type 활성화
     */
    @Transactional
    public CiRelationshipTypeResponse enableRelationshipType(
            Long relationshipTypeId
    ) {
        CiRelationshipType relationshipType =
                findRelationshipType(relationshipTypeId);

        relationshipType.enable();

        return relationshipMapper.toTypeResponse(relationshipType);
    }

    /**
     * Relationship Type 비활성화
     */
    @Transactional
    public CiRelationshipTypeResponse disableRelationshipType(
            Long relationshipTypeId
    ) {
        CiRelationshipType relationshipType =
                findRelationshipType(relationshipTypeId);

        relationshipType.disable();

        return relationshipMapper.toTypeResponse(relationshipType);
    }

    /**
     * Relationship Type 목록 조회
     */
    public List<CiRelationshipTypeResponse> getRelationshipTypes(
            boolean includeDisabled
    ) {
        List<CiRelationshipType> relationshipTypes =
                includeDisabled
                        ? relationshipTypeRepository
                                .findAllByOrderBySortOrderAscNameAsc()
                        : relationshipTypeRepository
                                .findAllByEnabledTrueOrderBySortOrderAscNameAsc();

        return relationshipTypes.stream()
                .map(relationshipMapper::toTypeResponse)
                .toList();
    }

    private ConfigurationItem findCi(Long ciId) {
        return configurationItemRepository.findById(ciId)
                .orElseThrow(() ->
                        new BusinessException(
                                CiRelationshipErrorCode.RELATIONSHIP_CI_NOT_FOUND
                        )
                );
    }

    private CiRelationship findRelationship(Long relationshipId) {
        return relationshipRepository.findById(relationshipId)
                .orElseThrow(() ->
                        new BusinessException(
                                CiRelationshipErrorCode.RELATIONSHIP_NOT_FOUND
                        )
                );
    }

    private CiRelationshipType findRelationshipType(Long relationshipTypeId) {
        return relationshipTypeRepository.findById(relationshipTypeId)
                .orElseThrow(() ->
                        new BusinessException(
                                CiRelationshipErrorCode.RELATIONSHIP_TYPE_NOT_FOUND
                        )
                );
    }

    private void validateRelationshipTypeEnabled(
            CiRelationshipType relationshipType
    ) {
        if (!Boolean.TRUE.equals(relationshipType.getEnabled())) {
            throw new BusinessException(
                    CiRelationshipErrorCode.RELATIONSHIP_TYPE_DISABLED
            );
        }
    }

    private User getCurrentUser() {
        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || !(authentication.getPrincipal() instanceof UserPrincipal principal)) {
            throw new BusinessException(CommonErrorCode.UNAUTHORIZED);
        }

        return userRepository.findById(principal.getUserId())
                .orElseThrow(() ->
                        new BusinessException(CommonErrorCode.USER_NOT_FOUND)
                );
    }
}

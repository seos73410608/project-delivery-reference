
package com.seos.cmdb.relationship.service;

import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.cmdb.relationship.dto.request.CreateCiRelationshipRequest;
import com.seos.cmdb.relationship.dto.request.UpdateCiRelationshipRequest;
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
import com.seos.pmis.auth.security.principal.UserPrincipal;
import com.seos.pmis.user.entity.User;
import com.seos.pmis.user.repository.UserRepository;
import com.seos.cmdb.relationship.dto.request.CreateCiRelationshipTypeRequest;
import com.seos.cmdb.relationship.dto.request.UpdateCiRelationshipTypeRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyBoolean;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CiRelationshipServiceTest {

    @Mock
    private CiRelationshipRepository relationshipRepository;

    @Mock
    private CiRelationshipTypeRepository relationshipTypeRepository;

    @Mock
    private ConfigurationItemRepository configurationItemRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CiRelationshipMapper relationshipMapper;

    @InjectMocks
    private CiRelationshipService relationshipService;

    private ConfigurationItem sourceCi;
    private ConfigurationItem targetCi;
    private CiRelationshipType relationshipType;
    private CiRelationshipResponse response;

    @BeforeEach
    void setUp() {
        sourceCi = ConfigurationItem.builder()
                .id(100L)
                .ciCode("CI-000100")
                .ciName("애플리케이션 서버")
                .build();

        targetCi = ConfigurationItem.builder()
                .id(200L)
                .ciCode("CI-000200")
                .ciName("데이터베이스 서버")
                .build();

        relationshipType = CiRelationshipType.builder()
                .id(1L)
                .code("DEPENDS_ON")
                .name("의존")
                .enabled(true)
                .sortOrder(1)
                .build();

        response = CiRelationshipResponse.builder()
                .id(10L)
                .sourceCiId(100L)
                .targetCiId(200L)
                .relationshipTypeId(1L)
                .status(RelationshipStatus.ACTIVE)
                .build();
    }

    @Test
    void create_신규_관계를_생성한다() {
        CreateCiRelationshipRequest request =
                mock(CreateCiRelationshipRequest.class);

        when(request.getTargetCiId()).thenReturn(200L);
        when(request.getRelationshipTypeId()).thenReturn(1L);
        when(request.getDescription()).thenReturn("DB 의존 관계");

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(sourceCi));
        when(configurationItemRepository.findById(200L))
                .thenReturn(Optional.of(targetCi));
        when(relationshipTypeRepository.findById(1L))
                .thenReturn(Optional.of(relationshipType));
        when(relationshipRepository
                .findBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdAndEffectiveToIsNull(
                        100L, 200L, 1L
                ))
                .thenReturn(Optional.empty());

        when(relationshipRepository.save(any(CiRelationship.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));
        when(relationshipMapper.toResponse(any(CiRelationship.class)))
                .thenReturn(response);

        CiRelationshipResponse result =
                relationshipService.create(100L, request);

        assertThat(result.getStatus()).isEqualTo(RelationshipStatus.ACTIVE);

        verify(relationshipRepository).save(any(CiRelationship.class));
    }

    @Test
    void create_이미_ACTIVE인_관계는_기존_관계를_그대로_반환한다() {
        CreateCiRelationshipRequest request =
                mock(CreateCiRelationshipRequest.class);

        when(request.getTargetCiId()).thenReturn(200L);
        when(request.getRelationshipTypeId()).thenReturn(1L);

        CiRelationship existing = CiRelationship.builder()
                .id(10L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .description("기존 설명")
                .status(RelationshipStatus.ACTIVE)
                .build();

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(sourceCi));
        when(configurationItemRepository.findById(200L))
                .thenReturn(Optional.of(targetCi));
        when(relationshipTypeRepository.findById(1L))
                .thenReturn(Optional.of(relationshipType));
        when(relationshipRepository
                .findBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdAndEffectiveToIsNull(
                        100L, 200L, 1L
                ))
                .thenReturn(Optional.of(existing));
        when(relationshipMapper.toResponse(existing))
                .thenReturn(response);

        CiRelationshipResponse result =
                relationshipService.create(100L, request);

        assertThat(result.getId()).isEqualTo(10L);
        assertThat(existing.getDescription()).isEqualTo("기존 설명");
        assertThat(existing.getStatus()).isEqualTo(RelationshipStatus.ACTIVE);

        verify(relationshipRepository, never()).save(any());
        verify(relationshipMapper).toResponse(existing);
    }

    @Test
    void create_INACTIVE_관계는_기존_이력을_유지하고_새_ID로_생성한다() {
        CreateCiRelationshipRequest request =
                mock(CreateCiRelationshipRequest.class);

        when(request.getTargetCiId()).thenReturn(200L);
        when(request.getRelationshipTypeId()).thenReturn(1L);
        when(request.getDescription()).thenReturn("재등록된 설명");

        LocalDateTime deactivatedAt = LocalDateTime.now().minusDays(1);

        User previousActor = mock(User.class);

        CiRelationship previous = CiRelationship.builder()
                .id(10L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .description("이전 설명")
                .status(RelationshipStatus.INACTIVE)
                .effectiveFrom(deactivatedAt.minusDays(10))
                .effectiveTo(deactivatedAt)
                .deactivatedAt(deactivatedAt)
                .deactivatedBy(previousActor)
                .deactivationReason("이전 종료 사유")
                .build();

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(sourceCi));
        when(configurationItemRepository.findById(200L))
                .thenReturn(Optional.of(targetCi));
        when(relationshipTypeRepository.findById(1L))
                .thenReturn(Optional.of(relationshipType));
        when(relationshipRepository
                .findBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdAndEffectiveToIsNull(
                        100L, 200L, 1L
                ))
                .thenReturn(Optional.empty());

        when(relationshipRepository.save(any(CiRelationship.class)))
                .thenAnswer(invocation -> {
                    CiRelationship saved = invocation.getArgument(0);
                    return saved;
                });

        when(relationshipMapper.toResponse(any(CiRelationship.class)))
                .thenReturn(response);

        relationshipService.create(100L, request);

        verify(relationshipRepository).save(argThat(saved ->
                saved.getId() == null
                        && saved.getStatus() == RelationshipStatus.ACTIVE
                        && "재등록된 설명".equals(saved.getDescription())
                        && saved.getSourceCi() == sourceCi
                        && saved.getTargetCi() == targetCi
                        && saved.getRelationshipType() == relationshipType
                        && saved.getEffectiveTo() == null
        ));

        assertThat(previous.getId()).isEqualTo(10L);
        assertThat(previous.getStatus()).isEqualTo(RelationshipStatus.INACTIVE);
        assertThat(previous.getEffectiveTo()).isEqualTo(deactivatedAt);
        assertThat(previous.getDeactivatedAt()).isEqualTo(deactivatedAt);
        assertThat(previous.getDeactivatedBy()).isSameAs(previousActor);
        assertThat(previous.getDeactivationReason()).isEqualTo("이전 종료 사유");

        verify(relationshipMapper).toResponse(any(CiRelationship.class));
    }

    @Test
    void create_비활성화된_Type으로_관계를_재연결할_수_없다() {
        CreateCiRelationshipRequest request =
                mock(CreateCiRelationshipRequest.class);

        when(request.getTargetCiId()).thenReturn(200L);
        when(request.getRelationshipTypeId()).thenReturn(1L);

        CiRelationshipType disabledType = CiRelationshipType.builder()
                .id(1L)
                .code("DEPENDS_ON")
                .name("의존")
                .enabled(false)
                .build();

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(sourceCi));
        when(configurationItemRepository.findById(200L))
                .thenReturn(Optional.of(targetCi));
        when(relationshipTypeRepository.findById(1L))
                .thenReturn(Optional.of(disabledType));
        when(relationshipRepository
                .findBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdAndEffectiveToIsNull(
                        100L, 200L, 1L
                ))
                .thenReturn(Optional.empty());

        assertThatThrownBy(() -> relationshipService.create(100L, request))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(CiRelationshipErrorCode.RELATIONSHIP_TYPE_DISABLED);

        verify(relationshipRepository, never()).save(any());
    }

    @Test
    void create_자기_자신과의_관계는_생성할_수_없다() {
        CreateCiRelationshipRequest request =
                mock(CreateCiRelationshipRequest.class);

        when(request.getTargetCiId()).thenReturn(100L);

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(sourceCi));

        assertThatThrownBy(() -> relationshipService.create(100L, request))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(
                        CiRelationshipErrorCode.RELATIONSHIP_SELF_REFERENCE
                );

        verify(relationshipRepository, never()).save(any());
    }

    @Test
    void getById_관계_ID로_단건_조회한다() {
        CiRelationship existing = CiRelationship.builder()
                .id(10L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .status(RelationshipStatus.ACTIVE)
                .build();

        when(relationshipRepository.findById(10L))
                .thenReturn(Optional.of(existing));
        when(relationshipMapper.toResponse(existing))
                .thenReturn(response);

        CiRelationshipResponse result = relationshipService.getById(10L);

        assertThat(result).isSameAs(response);
        verify(relationshipRepository).findById(10L);
        verify(relationshipMapper).toResponse(existing);
    }

    @Test
    void getHistory_동일한_관계의_전체_이력을_최신순으로_조회한다() {
        CiRelationship current = CiRelationship.builder()
                .id(20L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .status(RelationshipStatus.ACTIVE)
                .build();

        CiRelationship previous = CiRelationship.builder()
                .id(10L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .status(RelationshipStatus.INACTIVE)
                .build();

        CiRelationshipResponse currentResponse =
                CiRelationshipResponse.builder().id(20L).build();
        CiRelationshipResponse previousResponse =
                CiRelationshipResponse.builder().id(10L).build();

        when(relationshipRepository.findById(20L))
                .thenReturn(Optional.of(current));
        when(relationshipRepository
                .findAllBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdOrderByEffectiveFromDesc(
                        100L, 200L, 1L
                ))
                .thenReturn(List.of(current, previous));
        when(relationshipMapper.toResponse(current))
                .thenReturn(currentResponse);
        when(relationshipMapper.toResponse(previous))
                .thenReturn(previousResponse);

        List<CiRelationshipResponse> result =
                relationshipService.getHistory(20L);

        assertThat(result).containsExactly(currentResponse, previousResponse);

        verify(relationshipRepository).findById(20L);
        verify(relationshipRepository)
                .findAllBySourceCi_IdAndTargetCi_IdAndRelationshipType_IdOrderByEffectiveFromDesc(
                        100L, 200L, 1L
                );
    }

    @Test
    void getAllForCi_OUTGOING_조건으로_관계_목록을_조회한다() {
        CiRelationship existing = CiRelationship.builder()
                .id(10L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .status(RelationshipStatus.ACTIVE)
                .build();

        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(sourceCi));
        when(relationshipRepository.findAllForCi(
                100L, true, false, RelationshipStatus.ACTIVE, 1L
        )).thenReturn(List.of(existing));
        when(relationshipMapper.toResponse(existing))
                .thenReturn(response);

        List<CiRelationshipResponse> result =
                relationshipService.getAllForCi(
                        100L,
                        RelationshipDirection.OUTGOING,
                        RelationshipStatus.ACTIVE,
                        1L
                );

        assertThat(result).hasSize(1);
        assertThat(result.get(0)).isSameAs(response);

        verify(relationshipRepository).findAllForCi(
                100L, true, false, RelationshipStatus.ACTIVE, 1L
        );
    }

    @Test
    void getAllForCi_방향이_null이면_예외가_발생한다() {
        when(configurationItemRepository.findById(100L))
                .thenReturn(Optional.of(sourceCi));

        assertThatThrownBy(() ->
                relationshipService.getAllForCi(100L, null, null, null)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(
                        CiRelationshipErrorCode.RELATIONSHIP_INVALID_DIRECTION
                );

        verify(relationshipRepository, never())
                .findAllForCi(any(), anyBoolean(), anyBoolean(), any(), any());
    }

    @Test
    void update_관계_설명만_수정한다() {
        CiRelationship existing = CiRelationship.builder()
                .id(10L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .description("수정 전 설명")
                .status(RelationshipStatus.ACTIVE)
                .build();

        UpdateCiRelationshipRequest request =
                mock(UpdateCiRelationshipRequest.class);

        when(request.getDescription()).thenReturn("수정 후 설명");
        when(relationshipRepository.findById(10L))
                .thenReturn(Optional.of(existing));
        when(relationshipMapper.toResponse(existing))
                .thenReturn(response);

        CiRelationshipResponse result =
                relationshipService.update(10L, request);

        assertThat(existing.getDescription()).isEqualTo("수정 후 설명");
        assertThat(existing.getSourceCi()).isSameAs(sourceCi);
        assertThat(existing.getTargetCi()).isSameAs(targetCi);
        assertThat(existing.getRelationshipType()).isSameAs(relationshipType);
        assertThat(result).isSameAs(response);

        verify(relationshipRepository, never()).save(any());
    }

    @Test
    void deactivate_인증된_사용자와_사유_및_종료일시를_기록한다() {
        CiRelationship existing = CiRelationship.builder()
                .id(10L)
                .sourceCi(sourceCi)
                .targetCi(targetCi)
                .relationshipType(relationshipType)
                .description("DB 의존 관계")
                .status(RelationshipStatus.ACTIVE)
                .build();

        User actor = mock(User.class);

        UserPrincipal principal = UserPrincipal.builder()
                .userId(7L)
                .username("test-user")
                .password("test-password")
                .role("ROLE_USER")
                .build();

        UsernamePasswordAuthenticationToken authentication =
                new UsernamePasswordAuthenticationToken(
                        principal,
                        null,
                        principal.getAuthorities()
                );

        SecurityContextHolder.getContext()
                .setAuthentication(authentication);

        when(relationshipRepository.findById(10L))
                .thenReturn(Optional.of(existing));
        when(userRepository.findById(7L))
                .thenReturn(Optional.of(actor));
        when(relationshipMapper.toResponse(existing))
                .thenReturn(response);

        try {
            CiRelationshipResponse result =
                    relationshipService.deactivate(
                            10L,
                            "서버 교체에 따른 관계 종료"
                    );

            assertThat(existing.getStatus())
                    .isEqualTo(RelationshipStatus.INACTIVE);
            assertThat(existing.getEffectiveTo()).isNotNull();
            assertThat(existing.getDeactivatedAt()).isNotNull();
            assertThat(existing.getEffectiveTo())
                    .isEqualTo(existing.getDeactivatedAt());
            assertThat(existing.getDeactivatedBy()).isSameAs(actor);
            assertThat(existing.getDeactivationReason())
                    .isEqualTo("서버 교체에 따른 관계 종료");
            assertThat(result).isSameAs(response);

            verify(userRepository).findById(7L);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }

    @Test
    void getRelationshipTypes_비활성_Type_포함_여부에_따라_조회한다() {
        CiRelationshipTypeResponse typeResponse =
                mock(CiRelationshipTypeResponse.class);

        when(relationshipTypeRepository
                .findAllByEnabledTrueOrderBySortOrderAscNameAsc())
                .thenReturn(List.of(relationshipType));

        when(relationshipMapper.toTypeResponse(relationshipType))
                .thenReturn(typeResponse);

        List<CiRelationshipTypeResponse> result =
                relationshipService.getRelationshipTypes(false);

        assertThat(result).containsExactly(typeResponse);

        verify(relationshipTypeRepository)
                .findAllByEnabledTrueOrderBySortOrderAscNameAsc();
        verify(relationshipTypeRepository, never())
                .findAllByOrderBySortOrderAscNameAsc();
    }
    @Test
    void createRelationshipType_신규_관계_유형을_생성한다() {
        CreateCiRelationshipTypeRequest request =
                mock(CreateCiRelationshipTypeRequest.class);

        when(request.getCode()).thenReturn("HOSTED_ON");
        when(request.getName()).thenReturn("호스팅");
        when(request.getDescription()).thenReturn("호스팅 관계");
        when(request.getSortOrder()).thenReturn(2);

        when(relationshipTypeRepository.existsByCode("HOSTED_ON"))
                .thenReturn(false);

        when(relationshipTypeRepository.save(any(CiRelationshipType.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        CiRelationshipTypeResponse typeResponse =
                mock(CiRelationshipTypeResponse.class);

        when(relationshipMapper.toTypeResponse(any(CiRelationshipType.class)))
                .thenReturn(typeResponse);

        CiRelationshipTypeResponse result =
                relationshipService.createRelationshipType(request);

        assertThat(result).isSameAs(typeResponse);

        verify(relationshipTypeRepository).save(argThat(saved ->
                "HOSTED_ON".equals(saved.getCode())
                        && "호스팅".equals(saved.getName())
                        && "호스팅 관계".equals(saved.getDescription())
                        && Boolean.TRUE.equals(saved.getEnabled())
                        && saved.getSortOrder() == 2
        ));
    }

    @Test
    void createRelationshipType_중복된_코드이면_예외가_발생한다() {
        CreateCiRelationshipTypeRequest request =
                mock(CreateCiRelationshipTypeRequest.class);

        when(request.getCode()).thenReturn("DEPENDS_ON");
        when(relationshipTypeRepository.existsByCode("DEPENDS_ON"))
                .thenReturn(true);

        assertThatThrownBy(() ->
                relationshipService.createRelationshipType(request)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(
                        CiRelationshipErrorCode.RELATIONSHIP_TYPE_CODE_DUPLICATE
                );

        verify(relationshipTypeRepository, never())
                .save(any(CiRelationshipType.class));
    }

    @Test
    void updateRelationshipType_코드는_유지하고_유형_정보를_수정한다() {
        UpdateCiRelationshipTypeRequest request =
                mock(UpdateCiRelationshipTypeRequest.class);

        when(request.getName()).thenReturn("호스팅 서버");
        when(request.getDescription()).thenReturn("수정된 설명");
        when(request.getSortOrder()).thenReturn(5);

        when(relationshipTypeRepository.findById(1L))
                .thenReturn(Optional.of(relationshipType));

        CiRelationshipTypeResponse typeResponse =
                mock(CiRelationshipTypeResponse.class);

        when(relationshipMapper.toTypeResponse(relationshipType))
                .thenReturn(typeResponse);

        CiRelationshipTypeResponse result =
                relationshipService.updateRelationshipType(1L, request);

        assertThat(result).isSameAs(typeResponse);
        assertThat(relationshipType.getCode()).isEqualTo("DEPENDS_ON");
        assertThat(relationshipType.getName()).isEqualTo("호스팅 서버");
        assertThat(relationshipType.getDescription()).isEqualTo("수정된 설명");
        assertThat(relationshipType.getSortOrder()).isEqualTo(5);

        verify(relationshipTypeRepository, never())
                .save(any(CiRelationshipType.class));
    }

    @Test
    void enableRelationshipType_비활성_유형을_활성화한다() {
        CiRelationshipType disabledType = CiRelationshipType.builder()
                .id(1L)
                .code("DEPENDS_ON")
                .name("의존")
                .enabled(false)
                .sortOrder(1)
                .build();

        when(relationshipTypeRepository.findById(1L))
                .thenReturn(Optional.of(disabledType));

        CiRelationshipTypeResponse typeResponse =
                mock(CiRelationshipTypeResponse.class);

        when(relationshipMapper.toTypeResponse(disabledType))
                .thenReturn(typeResponse);

        CiRelationshipTypeResponse result =
                relationshipService.enableRelationshipType(1L);

        assertThat(result).isSameAs(typeResponse);
        assertThat(disabledType.getEnabled()).isTrue();
    }

    @Test
    void disableRelationshipType_활성_유형을_비활성화한다() {
        when(relationshipTypeRepository.findById(1L))
                .thenReturn(Optional.of(relationshipType));

        CiRelationshipTypeResponse typeResponse =
                mock(CiRelationshipTypeResponse.class);

        when(relationshipMapper.toTypeResponse(relationshipType))
                .thenReturn(typeResponse);

        CiRelationshipTypeResponse result =
                relationshipService.disableRelationshipType(1L);

        assertThat(result).isSameAs(typeResponse);
        assertThat(relationshipType.getEnabled()).isFalse();
    }
}

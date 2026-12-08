
package com.seos.pmis.requirement.service;

import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.common.exception.BusinessException;
import com.seos.pmis.requirement.entity.OperationalScope;
import com.seos.pmis.requirement.entity.OperationalScopeCi;
import com.seos.pmis.requirement.exception.OperationalScopeCiErrorCode;
import com.seos.pmis.requirement.exception.OperationalScopeErrorCode;
import com.seos.pmis.requirement.mapper.OperationalScopeCiMapper;
import com.seos.pmis.requirement.repository.OperationalScopeCiRepository;
import com.seos.pmis.requirement.repository.OperationalScopeRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OperationalScopeCiServiceTest {

    @Mock
    private OperationalScopeRepository operationalScopeRepository;

    @Mock
    private OperationalScopeCiRepository operationalScopeCiRepository;

    @Mock
    private ConfigurationItemRepository configurationItemRepository;

    @Mock
    private OperationalScope operationalScope;

    @Mock
    private ConfigurationItem configurationItem;

    private OperationalScopeCiService operationalScopeCiService;

    private static final Long SCOPE_ID = 1L;
    private static final Long CI_ID = 100L;

    @BeforeEach
    void setUp() {
        operationalScopeCiService = new OperationalScopeCiService(
                operationalScopeRepository,
                operationalScopeCiRepository,
                configurationItemRepository,
                new OperationalScopeCiMapper()
        );
    }

    @Test
    void connect_createsOperationalScopeCiSuccessfully() {
        // given
        givenMapperData();
        givenScopeExists();
        givenCiExists();

        when(operationalScopeCiRepository
                .existsByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
                        SCOPE_ID,
                        CI_ID
                )).thenReturn(false);

        when(operationalScopeCiRepository.save(any(OperationalScopeCi.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        // when
        var result = operationalScopeCiService.connect(SCOPE_ID, CI_ID);

        // then
        assertThat(result.getScopeId()).isEqualTo(SCOPE_ID);
        assertThat(result.getCiId()).isEqualTo(CI_ID);
        assertThat(result.getEffectiveFrom()).isNotNull();
        assertThat(result.getEffectiveTo()).isNull();

        verify(operationalScopeCiRepository)
                .save(any(OperationalScopeCi.class));
    }

    @Test
    void connectThrowsExceptionWhenActiveConnectionAlreadyExists() {
        // given
        givenScopeExists();
        givenCiExists();

        when(operationalScopeCiRepository
                .existsByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
                        SCOPE_ID,
                        CI_ID
                )).thenReturn(true);

        // when & then
        assertThatThrownBy(
                () -> operationalScopeCiService.connect(SCOPE_ID, CI_ID)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(
                        OperationalScopeCiErrorCode.OPERATIONAL_SCOPE_CI_ALREADY_EXISTS
                );

        verify(operationalScopeCiRepository, never())
                .save(any(OperationalScopeCi.class));
    }

    @Test
    void connectThrowsExceptionWhenScopeDoesNotExist() {
        // given
        when(operationalScopeRepository.findById(SCOPE_ID))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> operationalScopeCiService.connect(SCOPE_ID, CI_ID)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(
                        OperationalScopeErrorCode.OPERATIONAL_SCOPE_NOT_FOUND
                );

        verify(configurationItemRepository, never()).findById(any());
        verify(operationalScopeCiRepository, never()).save(any());
    }

    @Test
    void connectThrowsExceptionWhenCiDoesNotExist() {
        // given
        givenScopeExists();

        when(configurationItemRepository.findById(CI_ID))
                .thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> operationalScopeCiService.connect(SCOPE_ID, CI_ID)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(ConfigurationItemErrorCode.CI_NOT_FOUND);

        verify(operationalScopeCiRepository, never()).save(any());
    }

    @Test
    void connectAllowsReconnectionAfterPreviousConnectionWasClosed() {
        // given
        givenScopeExists();
        givenMapperData();
        givenCiExists();

        when(operationalScopeCiRepository
                .existsByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
                        SCOPE_ID,
                        CI_ID
                )).thenReturn(false);

        when(operationalScopeCiRepository.save(any(OperationalScopeCi.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        // when
        var result = operationalScopeCiService.connect(SCOPE_ID, CI_ID);

        // then
        assertThat(result.getScopeId()).isEqualTo(SCOPE_ID);
        assertThat(result.getCiId()).isEqualTo(CI_ID);
        assertThat(result.getEffectiveFrom()).isNotNull();
        assertThat(result.getEffectiveTo()).isNull();

        verify(operationalScopeCiRepository)
                .existsByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
                        SCOPE_ID,
                        CI_ID
                );
        verify(operationalScopeCiRepository)
                .save(any(OperationalScopeCi.class));
    }

    @Test
    void getAllByScopeIdReturnsOnlyActiveConnections() {
        // given
        givenMapperData();
        givenScopeExists();

        OperationalScopeCi activeConnection =
                OperationalScopeCi.create(operationalScope, configurationItem);

        when(operationalScopeCiRepository
                .findAllByOperationalScopeIdAndEffectiveToIsNullOrderByEffectiveFromDesc(
                        SCOPE_ID
                )).thenReturn(List.of(activeConnection));

        // when
        var result = operationalScopeCiService.getAllByScopeId(SCOPE_ID);

        // then
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getEffectiveTo()).isNull();

        verify(operationalScopeCiRepository)
                .findAllByOperationalScopeIdAndEffectiveToIsNullOrderByEffectiveFromDesc(
                        SCOPE_ID
                );
        verify(operationalScopeCiRepository, never())
                .findAllByOperationalScopeIdOrderByEffectiveFromDesc(any());
    }

    @Test
    void getHistoryByScopeIdReturnsAllConnectionHistory() {
        // given
        givenMapperData();
        givenScopeExists();

        OperationalScopeCi activeConnection =
                OperationalScopeCi.create(operationalScope, configurationItem);

        OperationalScopeCi disconnectedConnection =
                OperationalScopeCi.create(operationalScope, configurationItem);

        disconnectedConnection.disconnect();

        when(operationalScopeCiRepository
                .findAllByOperationalScopeIdOrderByEffectiveFromDesc(SCOPE_ID))
                .thenReturn(List.of(activeConnection, disconnectedConnection));

        // when
        var result = operationalScopeCiService.getHistoryByScopeId(SCOPE_ID);

        // then
        assertThat(result).hasSize(2);
        assertThat(result.get(0).getEffectiveTo()).isNull();
        assertThat(result.get(1).getEffectiveTo()).isNotNull();

        verify(operationalScopeCiRepository)
                .findAllByOperationalScopeIdOrderByEffectiveFromDesc(SCOPE_ID);
    }

    @Test
    void disconnectSetsEffectiveToWithoutDeletingConnection() {
        // given
        givenScopeExists();

        OperationalScopeCi connection =
                OperationalScopeCi.create(operationalScope, configurationItem);

        when(operationalScopeCiRepository
                .findByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
                        SCOPE_ID,
                        CI_ID
                )).thenReturn(Optional.of(connection));

        // when
        operationalScopeCiService.disconnect(SCOPE_ID, CI_ID);

        // then
        assertThat(connection.getEffectiveTo()).isNotNull();

        verify(operationalScopeCiRepository, never())
                .delete(any(OperationalScopeCi.class));
        verify(operationalScopeCiRepository, never())
                .deleteById(anyLong());
    }

    @Test
    void disconnectThrowsExceptionWhenActiveConnectionDoesNotExist() {
        // given
        givenScopeExists();

        when(operationalScopeCiRepository
                .findByOperationalScopeIdAndConfigurationItemIdAndEffectiveToIsNull(
                        SCOPE_ID,
                        CI_ID
                )).thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(
                () -> operationalScopeCiService.disconnect(SCOPE_ID, CI_ID)
        )
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(
                        OperationalScopeCiErrorCode.OPERATIONAL_SCOPE_CI_NOT_FOUND
                );

        verify(operationalScopeCiRepository, never())
                .delete(any(OperationalScopeCi.class));
    }

    private void givenScopeExists() {
        when(operationalScopeRepository.findById(SCOPE_ID))
                .thenReturn(Optional.of(operationalScope));
    }

    private void givenMapperData() {
        when(operationalScope.getId()).thenReturn(SCOPE_ID);
        when(configurationItem.getId()).thenReturn(CI_ID);
        when(configurationItem.getCiType()).thenReturn(null);
    }

    private void givenCiExists() {
        when(configurationItemRepository.findById(CI_ID))
                .thenReturn(Optional.of(configurationItem));
    }
}

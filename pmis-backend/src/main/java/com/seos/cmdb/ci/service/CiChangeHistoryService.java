package com.seos.cmdb.ci.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.NullNode;
import com.seos.cmdb.ci.entity.CiChangeDetail;
import com.seos.cmdb.ci.entity.CiChangeEventType;
import com.seos.cmdb.ci.entity.CiChangeHistory;
import com.seos.cmdb.ci.entity.ConfigurationItem;
import com.seos.cmdb.ci.repository.CiChangeHistoryRepository;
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

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CiChangeHistoryService {

    private final CiChangeHistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    /**
     * CI 생성 이력 기록
     */
    @Transactional
    public void recordCreated(ConfigurationItem ci) {
        recordCreated(ci, Map.of());
    }

    /**
     * CI 생성 이력 기록
     *
     * 공통 CI 속성과 추가 도메인 속성을 하나의 CREATED 이벤트로 기록한다.
     */
    @Transactional
    public void recordCreated(
            ConfigurationItem ci,
            Map<String, Object[]> additionalAttributes
    ) {
        Map<String, Object[]> changes = new LinkedHashMap<>();

        addChange(changes, "ci_code", null, ci.getCiCode());
        addChange(changes, "ci_name", null, ci.getCiName());
        addChange(changes, "ci_type_id", null, ci.getCiType().getId());
        addChange(changes, "status", null, ci.getStatus());
        addChange(changes, "environment", null, ci.getEnvironment());
        addChange(changes, "manager_id", null,
                ci.getManager() == null ? null : ci.getManager().getId());
        addChange(changes, "location", null, ci.getLocation());
        addChange(changes, "description", null, ci.getDescription());

        if (additionalAttributes != null && !additionalAttributes.isEmpty()) {
            changes.putAll(additionalAttributes);
        }

        record(
                ci,
                CiChangeEventType.CREATED,
                "CI 생성",
                changes
        );
    }

    /**
     * CI 기본 정보 수정 이력 기록
     */
    @Transactional
    public void recordUpdated(
            ConfigurationItem ci,
            Map<String, Object[]> changes
    ) {
        recordUpdated(ci, changes, "CI 기본 정보 수정");
    }

    /**
     * CI 수정 이력 기록
     */
    @Transactional
    public void recordUpdated(
            ConfigurationItem ci,
            Map<String, Object[]> changes,
            String summary
    ) {
        if (changes == null || changes.isEmpty()) {
            return;
        }

        record(
                ci,
                CiChangeEventType.UPDATED,
                summary,
                changes
        );
    }

    /**
     * CI 상태 변경 이력 기록
     */
    @Transactional
    public void recordStatusChanged(
            ConfigurationItem ci,
            Object beforeStatus,
            Object afterStatus
    ) {
        if (java.util.Objects.equals(beforeStatus, afterStatus)) {
            return;
        }

        Map<String, Object[]> changes = new LinkedHashMap<>();
        addChange(changes, "status", beforeStatus, afterStatus);

        record(
                ci,
                CiChangeEventType.STATUS_CHANGED,
                "CI 상태 변경: " + beforeStatus + " → " + afterStatus,
                changes
        );
    }

    private void record(
            ConfigurationItem ci,
            CiChangeEventType eventType,
            String summary,
            Map<String, Object[]> changes
    ) {
        User currentUser = getCurrentUser();

        CiChangeHistory history = new CiChangeHistory(
                ci,
                eventType,
                currentUser,
                currentUser.getName(),
                summary
        );

        changes.forEach((attributeKey, values) ->
                history.addDetail(
                        new CiChangeDetail(
                                history,
                                attributeKey,
                                toJson(values[0]),
                                toJson(values[1])
                        )
                )
        );

        historyRepository.save(history);
    }

    private void addChange(
            Map<String, Object[]> changes,
            String key,
            Object before,
            Object after
    ) {
        changes.put(key, new Object[]{before, after});
    }

    private JsonNode toJson(Object value) {
        return value == null
                ? NullNode.getInstance()
                : objectMapper.valueToTree(value);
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
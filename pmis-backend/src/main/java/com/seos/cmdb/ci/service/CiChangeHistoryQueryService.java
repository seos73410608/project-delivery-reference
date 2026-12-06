package com.seos.cmdb.ci.service;

import com.seos.cmdb.ci.dto.response.CiChangeDetailResponse;
import com.seos.cmdb.ci.dto.response.CiChangeHistoryResponse;
import com.seos.cmdb.ci.entity.CiChangeDetail;
import com.seos.cmdb.ci.entity.CiChangeHistory;
import com.seos.cmdb.ci.exception.ConfigurationItemErrorCode;
import com.seos.cmdb.ci.repository.CiChangeDetailRepository;
import com.seos.cmdb.ci.repository.CiChangeHistoryRepository;
import com.seos.cmdb.ci.repository.ConfigurationItemRepository;
import com.seos.common.exception.BusinessException;
import com.seos.common.search.SearchPageableFactory;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class CiChangeHistoryQueryService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of(
            "id",
            "changedAt",
            "eventType",
            "changedByName"
    );

    private final ConfigurationItemRepository configurationItemRepository;
    private final CiChangeHistoryRepository historyRepository;
    private final CiChangeDetailRepository detailRepository;

    /**
     * CI 변경 이력 페이지 조회
     */
    public Page<CiChangeHistoryResponse> getChangeHistories(
            Long ciId,
            Integer page,
            Integer size,
            String sortBy,
            String direction
    ) {
        validateConfigurationItem(ciId);

        Pageable basePageable = SearchPageableFactory.create(
                page,
                size,
                sortBy,
                direction,
                "changedAt",
                Sort.Direction.DESC,
                ALLOWED_SORT_FIELDS
        );

        Pageable pageable = PageRequest.of(
                basePageable.getPageNumber(),
                basePageable.getPageSize(),
                basePageable.getSort().and(
                        Sort.by(Sort.Direction.DESC, "id")
                )
        );

        Page<CiChangeHistory> histories =
                historyRepository.findAllByConfigurationItem_Id(
                        ciId,
                        pageable
                );

        if (histories.isEmpty()) {
            return histories.map(history ->
                    toResponse(history, List.of())
            );
        }

        List<Long> historyIds = histories.getContent()
                .stream()
                .map(CiChangeHistory::getId)
                .toList();

        Map<Long, List<CiChangeDetail>> detailsByHistoryId =
                detailRepository
                        .findAllByHistory_IdInOrderByIdAsc(historyIds)
                        .stream()
                        .collect(Collectors.groupingBy(
                                detail -> detail.getHistory().getId()
                        ));

        return histories.map(history ->
                toResponse(
                        history,
                        detailsByHistoryId.getOrDefault(
                                history.getId(),
                                List.of()
                        )
                )
        );
    }

    private void validateConfigurationItem(Long ciId) {
        if (!configurationItemRepository.existsById(ciId)) {
            throw new BusinessException(
                    ConfigurationItemErrorCode.CI_NOT_FOUND
            );
        }
    }

    private CiChangeHistoryResponse toResponse(
            CiChangeHistory history,
            List<CiChangeDetail> details
    ) {
        List<CiChangeDetailResponse> detailResponses =
                details.stream()
                        .map(detail -> new CiChangeDetailResponse(
                                detail.getAttributeKey(),
                                detail.getBeforeData(),
                                detail.getAfterData()
                        ))
                        .toList();

        return new CiChangeHistoryResponse(
                history.getId(),
                history.getEventType(),
                history.getChangedBy().getId(),
                history.getChangedByName(),
                history.getChangedAt(),
                history.getChangeSummary(),
                detailResponses
        );
    }
}
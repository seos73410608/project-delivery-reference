package com.seos.pmis.project.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class LinkConfigurationItemRequest {

    @NotNull
    @Positive
    private Long ciId;
}

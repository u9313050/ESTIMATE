package com.mpls.estimate.screen.dto;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ManagedScreenResponse {

    private final Long screenId;
    private final String screenCode;
    private final String screenName;
    private final String screenPath;
    private final Integer sortOrder;
    private final String useYn;
    private final String description;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;
}

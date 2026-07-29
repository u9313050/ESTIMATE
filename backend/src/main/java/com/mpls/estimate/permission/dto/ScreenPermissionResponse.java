package com.mpls.estimate.permission.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ScreenPermissionResponse {

    private final Long permissionId;
    private final Long userId;
    private final Long screenId;
    private final String screenCode;
    private final String screenName;
    private final String screenPath;
    private final Integer sortOrder;
    private final String readYn;
    private final String saveYn;
    private final String deleteYn;
    private final String printYn;
}

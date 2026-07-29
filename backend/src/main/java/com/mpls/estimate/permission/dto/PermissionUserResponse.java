package com.mpls.estimate.permission.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class PermissionUserResponse {

    private final Long userId;
    private final String loginId;
    private final String userName;
    private final String roleCode;
    private final String useYn;
}

package com.mpls.estimate.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class LoginResponse {
    private final String loginId;
    private final String userName;
    private final String roleCode;
    private final String token;
    private final boolean passwordResetRequired;
}

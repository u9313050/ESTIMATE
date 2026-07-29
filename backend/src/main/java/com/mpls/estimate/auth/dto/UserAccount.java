package com.mpls.estimate.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class UserAccount {
    private final Long userId;
    private final String loginId;
    private final String passwordHash;
    private final String userName;
    private final String email;
    private final String roleCode;
    private final String passwordResetYn;
}

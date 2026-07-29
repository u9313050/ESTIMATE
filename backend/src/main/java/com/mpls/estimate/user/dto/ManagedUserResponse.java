package com.mpls.estimate.user.dto;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class ManagedUserResponse {
    private final Long userId;
    private final String loginId;
    private final String userName;
    private final String email;
    private final String roleCode;
    private final String useYn;
    private final LocalDateTime lastLoginAt;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;
}

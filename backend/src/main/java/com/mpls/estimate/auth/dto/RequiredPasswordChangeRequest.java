package com.mpls.estimate.auth.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RequiredPasswordChangeRequest {
    private String loginId;
    private String currentPassword;
    private String newPassword;
}

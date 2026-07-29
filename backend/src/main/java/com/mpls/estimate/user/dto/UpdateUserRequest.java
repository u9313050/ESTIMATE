package com.mpls.estimate.user.dto;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class UpdateUserRequest {
    private String userName;
    private String email;
    private String roleCode;
    private String useYn;
}

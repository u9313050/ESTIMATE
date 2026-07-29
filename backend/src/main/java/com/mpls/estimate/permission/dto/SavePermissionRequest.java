package com.mpls.estimate.permission.dto;

import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SavePermissionRequest {

    private List<ScreenPermissionItem> permissions;

    @Getter
    @Setter
    public static class ScreenPermissionItem {
        private Long screenId;
        private String readYn;
        private String saveYn;
        private String deleteYn;
        private String printYn;
    }
}

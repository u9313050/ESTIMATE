package com.mpls.estimate.permission.controller;

import com.mpls.estimate.common.response.ApiResponse;
import com.mpls.estimate.common.security.PermissionGuard;
import com.mpls.estimate.permission.dto.PermissionUserResponse;
import com.mpls.estimate.permission.dto.SavePermissionRequest;
import com.mpls.estimate.permission.dto.ScreenPermissionResponse;
import com.mpls.estimate.permission.service.PermissionService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/permissions")
public class PermissionController {

    private final PermissionService permissionService;
    private final PermissionGuard permissionGuard;

    public PermissionController(PermissionService permissionService, PermissionGuard permissionGuard) {
        this.permissionService = permissionService;
        this.permissionGuard = permissionGuard;
    }

    @GetMapping("/users")
    public ApiResponse<List<PermissionUserResponse>> findUsers(@RequestHeader(value = "Authorization", required = false) String authorization) {
        permissionGuard.requireRead(authorization, "/permissions");
        return ApiResponse.ok("조회되었습니다.", permissionService.findUsers());
    }

    @GetMapping("/users/{userId}")
    public ApiResponse<List<ScreenPermissionResponse>> findPermissions(@RequestHeader(value = "Authorization", required = false) String authorization, @PathVariable Long userId) {
        permissionGuard.requireRead(authorization, "/permissions");
        return ApiResponse.ok("조회되었습니다.", permissionService.findPermissions(userId));
    }

    @PutMapping("/users/{userId}")
    public ApiResponse<List<ScreenPermissionResponse>> savePermissions(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long userId,
            @RequestBody SavePermissionRequest request
    ) {
        permissionGuard.requireSave(authorization, "/permissions");
        return ApiResponse.ok("저장되었습니다.", permissionService.savePermissions(userId, request));
    }
}

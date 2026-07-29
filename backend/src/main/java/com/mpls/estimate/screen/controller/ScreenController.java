package com.mpls.estimate.screen.controller;

import com.mpls.estimate.common.response.ApiResponse;
import com.mpls.estimate.common.security.PermissionGuard;
import com.mpls.estimate.screen.dto.ManagedScreenResponse;
import com.mpls.estimate.screen.dto.SaveScreenRequest;
import com.mpls.estimate.screen.service.ScreenService;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/screens")
public class ScreenController {

    private final ScreenService screenService;
    private final PermissionGuard permissionGuard;

    public ScreenController(ScreenService screenService, PermissionGuard permissionGuard) {
        this.screenService = screenService;
        this.permissionGuard = permissionGuard;
    }

    @GetMapping
    public ApiResponse<List<ManagedScreenResponse>> findScreens(@RequestHeader(value = "Authorization", required = false) String authorization) {
        permissionGuard.requireRead(authorization, "/screens");
        return ApiResponse.ok("조회되었습니다.", screenService.findScreens());
    }

    @PostMapping
    public ApiResponse<ManagedScreenResponse> createScreen(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody SaveScreenRequest request
    ) {
        permissionGuard.requireSave(authorization, "/screens");
        return ApiResponse.ok("저장되었습니다.", screenService.createScreen(request));
    }

    @PutMapping("/{screenId}")
    public ApiResponse<ManagedScreenResponse> updateScreen(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long screenId,
            @RequestBody SaveScreenRequest request
    ) {
        permissionGuard.requireSave(authorization, "/screens");
        return ApiResponse.ok("저장되었습니다.", screenService.updateScreen(screenId, request));
    }

    @DeleteMapping("/{screenId}")
    public ApiResponse<ManagedScreenResponse> deleteScreen(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long screenId
    ) {
        permissionGuard.requireDelete(authorization, "/screens");
        return ApiResponse.ok("삭제되었습니다.", screenService.deleteScreen(screenId));
    }
}

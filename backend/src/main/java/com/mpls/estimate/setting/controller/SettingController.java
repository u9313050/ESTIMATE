package com.mpls.estimate.setting.controller;

import com.mpls.estimate.common.response.ApiResponse;
import com.mpls.estimate.common.security.PermissionGuard;
import com.mpls.estimate.setting.dto.SystemSettingsRequest;
import com.mpls.estimate.setting.dto.SystemSettingsResponse;
import com.mpls.estimate.setting.service.SettingService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/settings")
public class SettingController {

    private final SettingService settingService;
    private final PermissionGuard permissionGuard;

    public SettingController(SettingService settingService, PermissionGuard permissionGuard) {
        this.settingService = settingService;
        this.permissionGuard = permissionGuard;
    }

    @GetMapping
    public ApiResponse<SystemSettingsResponse> findSettings(@RequestHeader(value = "Authorization", required = false) String authorization) {
        permissionGuard.requireRead(authorization, "/settings");
        return ApiResponse.ok("조회되었습니다.", settingService.findSettings());
    }

    @PutMapping
    public ApiResponse<SystemSettingsResponse> saveSettings(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody SystemSettingsRequest request
    ) {
        permissionGuard.requireSave(authorization, "/settings");
        return ApiResponse.ok("저장되었습니다.", settingService.saveSettings(request));
    }
}

package com.mpls.estimate.user.controller;

import com.mpls.estimate.common.response.ApiResponse;
import com.mpls.estimate.common.security.PermissionGuard;
import com.mpls.estimate.user.dto.ManagedUserResponse;
import com.mpls.estimate.user.dto.UpdateUserRequest;
import com.mpls.estimate.user.service.UserService;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final PermissionGuard permissionGuard;

    public UserController(UserService userService, PermissionGuard permissionGuard) {
        this.userService = userService;
        this.permissionGuard = permissionGuard;
    }

    @GetMapping
    public ApiResponse<List<ManagedUserResponse>> findUsers(@RequestHeader(value = "Authorization", required = false) String authorization) {
        permissionGuard.requireRead(authorization, "/users");
        return ApiResponse.ok("조회되었습니다.", userService.findUsers());
    }

    @PutMapping("/{userId}")
    public ApiResponse<ManagedUserResponse> updateUser(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long userId,
            @RequestBody UpdateUserRequest request
    ) {
        permissionGuard.requireSave(authorization, "/users");
        return ApiResponse.ok("저장되었습니다.", userService.updateUser(userId, request));
    }

    @DeleteMapping("/{userId}")
    public ApiResponse<ManagedUserResponse> deleteUser(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long userId
    ) {
        permissionGuard.requireDelete(authorization, "/users");
        return ApiResponse.ok("삭제되었습니다.", userService.deleteUser(userId));
    }

    @PutMapping("/{userId}/password")
    public ApiResponse<Void> changePassword(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long userId
    ) {
        permissionGuard.requireSave(authorization, "/users");
        userService.changePassword(userId);
        return ApiResponse.ok("비밀번호가 초기화되었습니다.", null);
    }
}

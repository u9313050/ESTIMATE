package com.mpls.estimate.auth.controller;

import com.mpls.estimate.auth.dto.LoginRequest;
import com.mpls.estimate.auth.dto.LoginResponse;
import com.mpls.estimate.auth.dto.RequiredPasswordChangeRequest;
import com.mpls.estimate.auth.dto.SignupRequest;
import com.mpls.estimate.auth.service.AuthService;
import com.mpls.estimate.common.response.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ApiResponse.ok("로그인되었습니다.", response);
    }

    @PostMapping("/signup")
    public ApiResponse<Void> signup(@RequestBody SignupRequest request) {
        authService.signup(request);
        return ApiResponse.ok("회원가입 신청이 완료되었습니다. 관리자 승인 후 사용할 수 있습니다.", null);
    }

    @PostMapping("/password/change-required")
    public ApiResponse<LoginResponse> changeRequiredPassword(@RequestBody RequiredPasswordChangeRequest request) {
        return ApiResponse.ok("비밀번호가 변경되었습니다.", authService.changeRequiredPassword(request));
    }

    @GetMapping("/me")
    public ApiResponse<LoginResponse> me() {
        return ApiResponse.ok("조회되었습니다.", new LoginResponse("MPLS", "MPLS 관리자", "ADMIN", "dev-token", false));
    }
}

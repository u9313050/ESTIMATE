package com.mpls.estimate.auth.service;

import com.mpls.estimate.auth.dto.LoginRequest;
import com.mpls.estimate.auth.dto.LoginResponse;
import com.mpls.estimate.auth.dto.RequiredPasswordChangeRequest;
import com.mpls.estimate.auth.dto.SignupRequest;
import com.mpls.estimate.auth.dto.UserAccount;
import com.mpls.estimate.auth.repository.AuthRepository;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class AuthService {

    private final AuthRepository authRepository;

    public AuthService(AuthRepository authRepository) {
        this.authRepository = authRepository;
    }

    public LoginResponse login(LoginRequest request) {
        if (request == null || !StringUtils.hasText(request.getLoginId()) || !StringUtils.hasText(request.getPassword())) {
            throw new IllegalArgumentException("아이디와 비밀번호를 입력하세요.");
        }

        UserAccount account = authRepository.findActiveUserByLoginId(request.getLoginId())
                .orElseThrow(() -> new IllegalArgumentException("아이디 또는 비밀번호가 올바르지 않습니다."));

        boolean passwordResetRequired = "Y".equals(account.getPasswordResetYn());
        boolean passwordMatches = request.getPassword().equals(account.getPasswordHash());
        boolean resetLoginIdPasswordMatches = passwordResetRequired && request.getPassword().equals(account.getLoginId());
        if (!passwordMatches && !resetLoginIdPasswordMatches) {
            throw new IllegalArgumentException("아이디 또는 비밀번호가 올바르지 않습니다.");
        }

        if (passwordResetRequired) {
            return new LoginResponse(
                    account.getLoginId(),
                    account.getUserName(),
                    account.getRoleCode(),
                    "",
                    true
            );
        }

        authRepository.updateLastLoginAt(account.getUserId());

        return new LoginResponse(
                account.getLoginId(),
                account.getUserName(),
                account.getRoleCode(),
                "dev-token-" + account.getUserId(),
                false
        );
    }

    public LoginResponse changeRequiredPassword(RequiredPasswordChangeRequest request) {
        if (request == null
                || !StringUtils.hasText(request.getLoginId())
                || !StringUtils.hasText(request.getCurrentPassword())
                || !StringUtils.hasText(request.getNewPassword())) {
            throw new IllegalArgumentException("아이디, 현재 비밀번호, 새 비밀번호를 입력하세요.");
        }

        UserAccount account = authRepository.findActiveUserByLoginId(request.getLoginId())
                .orElseThrow(() -> new IllegalArgumentException("아이디 또는 비밀번호가 올바르지 않습니다."));

        if (!"Y".equals(account.getPasswordResetYn())) {
            throw new IllegalArgumentException("비밀번호 초기화 상태가 아닙니다.");
        }

        boolean passwordMatches = request.getCurrentPassword().equals(account.getPasswordHash());
        boolean resetLoginIdPasswordMatches = request.getCurrentPassword().equals(account.getLoginId());
        if (!passwordMatches && !resetLoginIdPasswordMatches) {
            throw new IllegalArgumentException("아이디 또는 비밀번호가 올바르지 않습니다.");
        }

        authRepository.changePasswordAndClearReset(account.getUserId(), request.getNewPassword());

        return new LoginResponse(
                account.getLoginId(),
                account.getUserName(),
                account.getRoleCode(),
                "dev-token-" + account.getUserId(),
                false
        );
    }

    public void signup(SignupRequest request) {
        if (request == null
                || !StringUtils.hasText(request.getLoginId())
                || !StringUtils.hasText(request.getPassword())
                || !StringUtils.hasText(request.getUserName())) {
            throw new IllegalArgumentException("아이디, 비밀번호, 이름을 입력하세요.");
        }

        if (authRepository.existsByLoginId(request.getLoginId())) {
            throw new IllegalArgumentException("이미 사용 중인 아이디입니다.");
        }

        authRepository.insertUser(request);
    }
}

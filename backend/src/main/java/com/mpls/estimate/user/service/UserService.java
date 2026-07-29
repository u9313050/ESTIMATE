package com.mpls.estimate.user.service;

import com.mpls.estimate.user.dto.ManagedUserResponse;
import com.mpls.estimate.user.dto.UpdateUserRequest;
import com.mpls.estimate.user.repository.UserRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<ManagedUserResponse> findUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public ManagedUserResponse updateUser(Long userId, UpdateUserRequest request) {
        if (userId == null) {
            throw new IllegalArgumentException("사용자 ID가 필요합니다.");
        }

        if (request == null || !StringUtils.hasText(request.getUserName())) {
            throw new IllegalArgumentException("이름을 입력하세요.");
        }

        if (!"ADMIN".equals(request.getRoleCode()) && !"USER".equals(request.getRoleCode())) {
            throw new IllegalArgumentException("권한은 ADMIN 또는 USER만 선택할 수 있습니다.");
        }

        if (!"Y".equals(request.getUseYn()) && !"N".equals(request.getUseYn())) {
            throw new IllegalArgumentException("사용여부는 Y 또는 N만 선택할 수 있습니다.");
        }

        int updated = userRepository.update(userId, request);
        if (updated == 0) {
            throw new IllegalArgumentException("사용자를 찾을 수 없습니다.");
        }

        return userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
    }

    @Transactional
    public ManagedUserResponse deleteUser(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("사용자 ID가 필요합니다.");
        }

        ManagedUserResponse user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        userRepository.deletePermissions(userId);
        int deleted = userRepository.delete(userId);
        if (deleted == 0) {
            throw new IllegalArgumentException("사용자를 삭제하지 못했습니다.");
        }

        return user;
    }

    @Transactional
    public void changePassword(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("사용자 ID가 필요합니다.");
        }

        ManagedUserResponse user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        int updated = userRepository.updatePassword(userId, user.getLoginId());
        if (updated == 0) {
            throw new IllegalArgumentException("사용자를 찾을 수 없습니다.");
        }
    }
}

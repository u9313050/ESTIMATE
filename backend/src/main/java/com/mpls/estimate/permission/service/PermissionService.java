package com.mpls.estimate.permission.service;

import com.mpls.estimate.permission.dto.PermissionUserResponse;
import com.mpls.estimate.permission.dto.SavePermissionRequest;
import com.mpls.estimate.permission.dto.ScreenPermissionResponse;
import com.mpls.estimate.permission.repository.PermissionRepository;
import java.util.Collections;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PermissionService {

    private final PermissionRepository permissionRepository;

    public PermissionService(PermissionRepository permissionRepository) {
        this.permissionRepository = permissionRepository;
    }

    public List<PermissionUserResponse> findUsers() {
        return permissionRepository.findUsers();
    }

    public List<ScreenPermissionResponse> findPermissions(Long userId) {
        PermissionUserResponse user = findUser(userId);
        return permissionRepository.findPermissions(userId, "ADMIN".equals(user.getRoleCode()));
    }

    @Transactional
    public List<ScreenPermissionResponse> savePermissions(Long userId, SavePermissionRequest request) {
        PermissionUserResponse user = findUser(userId);
        if ("ADMIN".equals(user.getRoleCode())) {
            throw new IllegalArgumentException("관리자는 모든 화면 권한이 자동 부여되므로 별도 저장할 수 없습니다.");
        }

        List<SavePermissionRequest.ScreenPermissionItem> permissions =
                request == null || request.getPermissions() == null ? Collections.emptyList() : request.getPermissions();

        for (SavePermissionRequest.ScreenPermissionItem item : permissions) {
            validate(item);
            permissionRepository.upsert(userId, item);
        }

        return permissionRepository.findPermissions(userId, false);
    }

    private PermissionUserResponse findUser(Long userId) {
        if (userId == null) {
            throw new IllegalArgumentException("사용자 ID가 필요합니다.");
        }

        return permissionRepository.findUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
    }

    private void validate(SavePermissionRequest.ScreenPermissionItem item) {
        if (item == null || item.getScreenId() == null) {
            throw new IllegalArgumentException("화면 ID가 필요합니다.");
        }

        item.setReadYn(normalizeYn(item.getReadYn()));
        item.setSaveYn(normalizeYn(item.getSaveYn()));
        item.setDeleteYn(normalizeYn(item.getDeleteYn()));
        item.setPrintYn(normalizeYn(item.getPrintYn()));
    }

    private String normalizeYn(String value) {
        return "Y".equalsIgnoreCase(value) ? "Y" : "N";
    }
}

package com.mpls.estimate.screen.service;

import com.mpls.estimate.screen.dto.ManagedScreenResponse;
import com.mpls.estimate.screen.dto.SaveScreenRequest;
import com.mpls.estimate.screen.repository.ScreenRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class ScreenService {

    private final ScreenRepository screenRepository;

    public ScreenService(ScreenRepository screenRepository) {
        this.screenRepository = screenRepository;
    }

    public List<ManagedScreenResponse> findScreens() {
        return screenRepository.findAll();
    }

    public ManagedScreenResponse createScreen(SaveScreenRequest request) {
        validate(request, null);
        Long screenId = screenRepository.insert(request);
        return screenRepository.findById(screenId)
                .orElseThrow(() -> new IllegalArgumentException("화면 정보를 찾을 수 없습니다."));
    }

    public ManagedScreenResponse updateScreen(Long screenId, SaveScreenRequest request) {
        if (screenId == null) {
            throw new IllegalArgumentException("화면 ID가 필요합니다.");
        }

        validate(request, screenId);
        int updated = screenRepository.update(screenId, request);
        if (updated == 0) {
            throw new IllegalArgumentException("화면 정보를 찾을 수 없습니다.");
        }

        return screenRepository.findById(screenId)
                .orElseThrow(() -> new IllegalArgumentException("화면 정보를 찾을 수 없습니다."));
    }

    public ManagedScreenResponse deleteScreen(Long screenId) {
        if (screenId == null) {
            throw new IllegalArgumentException("화면 ID가 필요합니다.");
        }

        int updated = screenRepository.deactivate(screenId);
        if (updated == 0) {
            throw new IllegalArgumentException("화면 정보를 찾을 수 없습니다.");
        }

        return screenRepository.findById(screenId)
                .orElseThrow(() -> new IllegalArgumentException("화면 정보를 찾을 수 없습니다."));
    }

    private void validate(SaveScreenRequest request, Long screenId) {
        if (request == null
                || !StringUtils.hasText(request.getScreenCode())
                || !StringUtils.hasText(request.getScreenName())
                || !StringUtils.hasText(request.getScreenPath())) {
            throw new IllegalArgumentException("화면 코드, 화면명, URL 경로를 입력하세요.");
        }

        request.setScreenCode(request.getScreenCode().trim().toUpperCase());
        request.setScreenName(request.getScreenName().trim());
        request.setScreenPath(request.getScreenPath().trim());
        request.setUseYn(StringUtils.hasText(request.getUseYn()) ? request.getUseYn().trim().toUpperCase() : "Y");
        request.setSortOrder(request.getSortOrder() == null ? 0 : request.getSortOrder());

        if (!"Y".equals(request.getUseYn()) && !"N".equals(request.getUseYn())) {
            throw new IllegalArgumentException("사용여부는 Y 또는 N만 선택할 수 있습니다.");
        }

        if (screenRepository.existsByScreenCode(request.getScreenCode(), screenId)) {
            throw new IllegalArgumentException("이미 사용 중인 화면 코드입니다.");
        }
    }
}

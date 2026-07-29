package com.mpls.estimate.item.service;

import com.mpls.estimate.item.dto.ManagedItemResponse;
import com.mpls.estimate.item.dto.SaveItemRequest;
import com.mpls.estimate.item.repository.ItemRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class ItemService {

    private final ItemRepository itemRepository;

    public ItemService(ItemRepository itemRepository) {
        this.itemRepository = itemRepository;
    }

    public List<ManagedItemResponse> findItems() {
        return itemRepository.findAll();
    }

    public ManagedItemResponse createItem(SaveItemRequest request) {
        validate(request, null);
        Long itemId = itemRepository.insert(request);
        return itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("품목 정보를 찾을 수 없습니다."));
    }

    public ManagedItemResponse updateItem(Long itemId, SaveItemRequest request) {
        if (itemId == null) {
            throw new IllegalArgumentException("품목 ID가 필요합니다.");
        }

        validate(request, itemId);
        int updated = itemRepository.update(itemId, request);
        if (updated == 0) {
            throw new IllegalArgumentException("품목 정보를 찾을 수 없습니다.");
        }

        return itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("품목 정보를 찾을 수 없습니다."));
    }

    public ManagedItemResponse deleteItem(Long itemId) {
        if (itemId == null) {
            throw new IllegalArgumentException("품목 ID가 필요합니다.");
        }

        int updated = itemRepository.deactivate(itemId);
        if (updated == 0) {
            throw new IllegalArgumentException("품목 정보를 찾을 수 없습니다.");
        }

        return itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("품목 정보를 찾을 수 없습니다."));
    }

    private void validate(SaveItemRequest request, Long itemId) {
        if (request == null || !StringUtils.hasText(request.getItemName())) {
            throw new IllegalArgumentException("품목명을 입력하세요.");
        }

        request.setItemCode(normalizeText(request.getItemCode()));
        request.setItemName(request.getItemName().trim());
        request.setSpec(normalizeText(request.getSpec()));
        request.setUnit(normalizeText(request.getUnit()));
        request.setUseYn(StringUtils.hasText(request.getUseYn()) ? request.getUseYn().trim().toUpperCase() : "Y");
        request.setConstructionPrice(request.getConstructionPrice() == null ? BigDecimal.ZERO : request.getConstructionPrice());
        request.setUnitPrice(request.getUnitPrice() == null ? BigDecimal.ZERO : request.getUnitPrice());
        request.setSortOrder(request.getSortOrder() == null ? 0 : request.getSortOrder());
        request.setDescription(normalizeText(request.getDescription()));

        if (!"Y".equals(request.getUseYn()) && !"N".equals(request.getUseYn())) {
            throw new IllegalArgumentException("사용여부는 Y 또는 N만 선택할 수 있습니다.");
        }

        if (request.getConstructionPrice().signum() < 0) {
            throw new IllegalArgumentException("구축비는 0 이상이어야 합니다.");
        }

        if (request.getUnitPrice().signum() < 0) {
            throw new IllegalArgumentException("유지보수비는 0 이상이어야 합니다.");
        }

        if (request.getSortOrder() < 0) {
            throw new IllegalArgumentException("정렬순서는 0 이상이어야 합니다.");
        }

        if (StringUtils.hasText(request.getItemCode()) && itemRepository.existsByItemCode(request.getItemCode(), itemId)) {
            throw new IllegalArgumentException("이미 사용 중인 품목 코드입니다.");
        }
    }

    private String normalizeText(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}

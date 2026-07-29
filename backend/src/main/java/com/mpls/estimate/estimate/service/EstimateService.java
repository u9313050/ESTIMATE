package com.mpls.estimate.estimate.service;

import com.mpls.estimate.estimate.dto.ManagedEstimateResponse;
import com.mpls.estimate.common.exception.ConcurrencyException;
import com.mpls.estimate.estimate.dto.ManagedEstimateDetailResponse;
import com.mpls.estimate.estimate.dto.SaveEstimateRequest;
import com.mpls.estimate.estimate.repository.EstimateRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.Arrays;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class EstimateService {
    private static final List<String> STATUSES = Arrays.asList("DRAFT", "READY", "SENT", "APPROVED", "REJECTED", "CANCELLED");
    private static final DateTimeFormatter NO_DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");

    private final EstimateRepository estimateRepository;
    public EstimateService(EstimateRepository estimateRepository) {
        this.estimateRepository = estimateRepository;
    }

    public List<ManagedEstimateResponse> findEstimates() {
        return estimateRepository.findAll();
    }

    public ManagedEstimateDetailResponse findEstimate(Long estimateId) {
        if (estimateId == null) {
            throw new IllegalArgumentException("견적서 ID가 필요합니다.");
        }
        ManagedEstimateResponse estimate = estimateRepository.findById(estimateId)
                .orElseThrow(() -> new IllegalArgumentException("견적서를 찾을 수 없습니다."));
        return new ManagedEstimateDetailResponse(estimate, estimateRepository.findItems(estimateId));
    }

    @Transactional
    public ManagedEstimateResponse createEstimate(SaveEstimateRequest request) {
        validate(request);
        String estimateNo = createEstimateNo(request.getEstimateDate());
        Long estimateId = estimateRepository.insert(estimateNo, request);
        estimateRepository.replaceItems(estimateId, request);
        return estimateRepository.findById(estimateId)
                .orElseThrow(() -> new IllegalArgumentException("견적서를 찾을 수 없습니다."));
    }

    @Transactional
    public ManagedEstimateResponse updateEstimate(Long estimateId, SaveEstimateRequest request) {
        if (estimateId == null) {
            throw new IllegalArgumentException("견적서 ID가 필요합니다.");
        }
        validate(request);
        if (request.getVersionNo() == null) {
            throw new ConcurrencyException("최신 견적서 버전 정보가 없어 저장할 수 없습니다. 다시 조회한 후 저장하세요.");
        }
        int updated = estimateRepository.update(estimateId, request);
        if (updated == 0) {
            if (!estimateRepository.findById(estimateId).isPresent()) {
                throw new IllegalArgumentException("견적서를 찾을 수 없습니다.");
            }
            throw new ConcurrencyException("다른 사용자가 먼저 수정했습니다. 최신 내용을 조회한 후 다시 저장하세요.");
        }
        estimateRepository.replaceItems(estimateId, request);
        return estimateRepository.findById(estimateId)
                .orElseThrow(() -> new IllegalArgumentException("견적서를 찾을 수 없습니다."));
    }

    @Transactional
    public ManagedEstimateResponse deleteEstimate(Long estimateId, String deletedBy) {
        if (estimateId == null) {
            throw new IllegalArgumentException("견적서 ID가 필요합니다.");
        }
        ManagedEstimateResponse estimate = estimateRepository.findById(estimateId).orElseThrow(() -> new IllegalArgumentException("견적서를 찾을 수 없습니다."));
        int updated = estimateRepository.softDelete(estimateId, deletedBy);
        if (updated == 0) {
            throw new IllegalArgumentException("견적서를 찾을 수 없습니다.");
        }
        return estimate;
    }

    private void validate(SaveEstimateRequest request) {
        if (request == null || !StringUtils.hasText(request.getCustomerName())) {
            throw new IllegalArgumentException("고객명을 입력하세요.");
        }

        request.setEstimateName(normalizeText(request.getEstimateName()));
        request.setCustomerName(request.getCustomerName().trim());
        request.setManagerName(normalizeText(request.getManagerName()));
        request.setMemo(normalizeText(request.getMemo()));
        request.setEstimateDate(request.getEstimateDate() == null ? LocalDate.now() : request.getEstimateDate());
        request.setStatus(StringUtils.hasText(request.getStatus()) ? request.getStatus().trim().toUpperCase() : "DRAFT");
        request.setConstructionIncludedYn("Y".equalsIgnoreCase(request.getConstructionIncludedYn()) ? "Y" : "N");
        request.setConstructionDiscountAmount(defaultAmount(request.getConstructionDiscountAmount()));
        request.setSubtotal(defaultAmount(request.getSubtotal()));
        request.setTax(defaultAmount(request.getTax()));
        request.setDiscount(defaultAmount(request.getDiscount()));
        normalizeItemsAndAmounts(request);

        if (!STATUSES.contains(request.getStatus())) {
            throw new IllegalArgumentException("견적 상태가 올바르지 않습니다.");
        }
        if (request.getSubtotal().signum() < 0 || request.getTax().signum() < 0 || request.getDiscount().signum() < 0 || request.getConstructionDiscountAmount().signum() < 0) {
            throw new IllegalArgumentException("금액은 0 이상이어야 합니다.");
        }
    }

    private String createEstimateNo(LocalDate estimateDate) {
        String prefix = "EST-" + estimateDate.format(NO_DATE_FORMAT) + "-";
        int next = estimateRepository.countByDatePrefix(prefix) + 1;
        return prefix + String.format("%04d", next);
    }

    private BigDecimal defaultAmount(BigDecimal value) {
        return value == null ? BigDecimal.ZERO : value;
    }

    private String normalizeText(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }

    private void normalizeItemsAndAmounts(SaveEstimateRequest request) {
        List<SaveEstimateRequest.SaveEstimateItemRequest> nextItems = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;
        BigDecimal discount = BigDecimal.ZERO;
        BigDecimal constructionSubtotal = BigDecimal.ZERO;
        boolean includeConstruction = "Y".equalsIgnoreCase(request.getConstructionIncludedYn());

        if (request.getItems() != null) {
            int sortOrder = 10;
            for (SaveEstimateRequest.SaveEstimateItemRequest item : request.getItems()) {
                if (item == null || !StringUtils.hasText(item.getItemName())) {
                    continue;
                }

                item.setItemName(item.getItemName().trim());
                item.setSpec(normalizeText(item.getSpec()));
                item.setUnit(normalizeText(item.getUnit()));
                item.setQuantity(defaultAmount(item.getQuantity()));
                item.setConstructionPrice(defaultAmount(item.getConstructionPrice()));
                item.setUnitPrice(defaultAmount(item.getUnitPrice()));
                item.setDiscountRate(defaultAmount(item.getDiscountRate()));
                item.setDiscountAmount(defaultAmount(item.getDiscountAmount()));
                item.setSortOrder(item.getSortOrder() == null ? sortOrder : item.getSortOrder());
                constructionSubtotal = constructionSubtotal.add(item.getConstructionPrice());

                if (item.getQuantity().signum() < 0 || item.getConstructionPrice().signum() < 0 || item.getUnitPrice().signum() < 0 || item.getDiscountRate().signum() < 0 || item.getDiscountAmount().signum() < 0) {
                    throw new IllegalArgumentException("품목 수량, 단가, 할인율, 할인액은 0 이상이어야 합니다.");
                }
                if (item.getDiscountRate().compareTo(new BigDecimal("100")) > 0) {
                    item.setDiscountRate(new BigDecimal("100"));
                }

                if (item.getUnitPrice().signum() <= 0) {
                    item.setDiscountRate(BigDecimal.ZERO);
                    item.setDiscountAmount(BigDecimal.ZERO);
                    subtotal = subtotal.add(BigDecimal.ZERO);
                    nextItems.add(item);
                    sortOrder += 10;
                    continue;
                }

                BigDecimal discountAmount = item.getUnitPrice()
                        .multiply(item.getDiscountRate())
                        .divide(new BigDecimal("100"), 2, RoundingMode.HALF_UP);
                if (discountAmount.compareTo(item.getUnitPrice()) > 0) {
                    discountAmount = item.getUnitPrice();
                }
                BigDecimal supplyAmount = item.getUnitPrice().subtract(discountAmount);
                if (supplyAmount.signum() < 0) {
                    supplyAmount = BigDecimal.ZERO;
                }
                item.setDiscountAmount(discountAmount);

                subtotal = subtotal.add(supplyAmount);
                discount = discount.add(discountAmount);
                nextItems.add(item);
                sortOrder += 10;
            }
        }

        request.setItems(nextItems);
        BigDecimal constructionDiscountAmount = includeConstruction ? request.getConstructionDiscountAmount() : BigDecimal.ZERO;
        if (constructionDiscountAmount.compareTo(constructionSubtotal) > 0) {
            constructionDiscountAmount = constructionSubtotal;
        }
        request.setConstructionDiscountAmount(constructionDiscountAmount);
        request.setSubtotal(subtotal);
        if (discount.compareTo(subtotal) > 0) {
            discount = subtotal;
        }
        request.setDiscount(discount);
        BigDecimal taxableAmount = subtotal.subtract(discount);
        if (taxableAmount.signum() < 0) {
            taxableAmount = BigDecimal.ZERO;
        }
        request.setTax(taxableAmount.multiply(new BigDecimal("0.1")).setScale(2, RoundingMode.HALF_UP));
    }
}

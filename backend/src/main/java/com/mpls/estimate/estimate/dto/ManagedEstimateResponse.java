package com.mpls.estimate.estimate.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class ManagedEstimateResponse {
    private final Long estimateId;
    private final String estimateNo;
    private final String estimateName;
    private final Long customerId;
    private final String customerName;
    private final String managerName;
    private final LocalDate estimateDate;
    private final String status;
    private final String constructionIncludedYn;
    private final BigDecimal constructionDiscountAmount;
    private final BigDecimal constructionTotal;
    private final BigDecimal subtotal;
    private final BigDecimal tax;
    private final BigDecimal discount;
    private final BigDecimal total;
    private final String memo;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;
    private final Integer versionNo;

    public ManagedEstimateResponse(Long estimateId, String estimateNo, String estimateName, Long customerId, String customerName, String managerName,
                                   LocalDate estimateDate, String status, String constructionIncludedYn, BigDecimal constructionDiscountAmount, BigDecimal constructionTotal, BigDecimal subtotal, BigDecimal tax,
                                   BigDecimal discount, BigDecimal total, String memo, LocalDateTime createdAt, LocalDateTime updatedAt, Integer versionNo) {
        this.estimateId = estimateId;
        this.estimateNo = estimateNo;
        this.estimateName = estimateName;
        this.customerId = customerId;
        this.customerName = customerName;
        this.managerName = managerName;
        this.estimateDate = estimateDate;
        this.status = status;
        this.constructionIncludedYn = constructionIncludedYn;
        this.constructionDiscountAmount = constructionDiscountAmount;
        this.constructionTotal = constructionTotal;
        this.subtotal = subtotal;
        this.tax = tax;
        this.discount = discount;
        this.total = total;
        this.memo = memo;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
        this.versionNo = versionNo;
    }

    public Long getEstimateId() { return estimateId; }
    public String getEstimateNo() { return estimateNo; }
    public String getEstimateName() { return estimateName; }
    public Long getCustomerId() { return customerId; }
    public String getCustomerName() { return customerName; }
    public String getManagerName() { return managerName; }
    public LocalDate getEstimateDate() { return estimateDate; }
    public String getStatus() { return status; }
    public String getConstructionIncludedYn() { return constructionIncludedYn; }
    public BigDecimal getConstructionDiscountAmount() { return constructionDiscountAmount; }
    public BigDecimal getConstructionTotal() { return constructionTotal; }
    public BigDecimal getSubtotal() { return subtotal; }
    public BigDecimal getTax() { return tax; }
    public BigDecimal getDiscount() { return discount; }
    public BigDecimal getTotal() { return total; }
    public String getMemo() { return memo; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public Integer getVersionNo() { return versionNo; }
}

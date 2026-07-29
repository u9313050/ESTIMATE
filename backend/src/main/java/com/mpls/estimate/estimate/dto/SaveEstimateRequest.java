package com.mpls.estimate.estimate.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class SaveEstimateRequest {
    private Integer versionNo;
    private Long customerId;
    private String estimateName;
    private String customerName;
    private String managerName;
    private LocalDate estimateDate;
    private String status;
    private String constructionIncludedYn;
    private BigDecimal constructionDiscountAmount;
    private BigDecimal subtotal;
    private BigDecimal tax;
    private BigDecimal discount;
    private String memo;
    private List<SaveEstimateItemRequest> items = new ArrayList<>();

    public Integer getVersionNo() { return versionNo; }
    public void setVersionNo(Integer versionNo) { this.versionNo = versionNo; }

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }
    public String getEstimateName() { return estimateName; }
    public void setEstimateName(String estimateName) { this.estimateName = estimateName; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getManagerName() { return managerName; }
    public void setManagerName(String managerName) { this.managerName = managerName; }
    public LocalDate getEstimateDate() { return estimateDate; }
    public void setEstimateDate(LocalDate estimateDate) { this.estimateDate = estimateDate; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getConstructionIncludedYn() { return constructionIncludedYn; }
    public void setConstructionIncludedYn(String constructionIncludedYn) { this.constructionIncludedYn = constructionIncludedYn; }
    public BigDecimal getConstructionDiscountAmount() { return constructionDiscountAmount; }
    public void setConstructionDiscountAmount(BigDecimal constructionDiscountAmount) { this.constructionDiscountAmount = constructionDiscountAmount; }
    public BigDecimal getSubtotal() { return subtotal; }
    public void setSubtotal(BigDecimal subtotal) { this.subtotal = subtotal; }
    public BigDecimal getTax() { return tax; }
    public void setTax(BigDecimal tax) { this.tax = tax; }
    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }
    public String getMemo() { return memo; }
    public void setMemo(String memo) { this.memo = memo; }
    public List<SaveEstimateItemRequest> getItems() { return items; }
    public void setItems(List<SaveEstimateItemRequest> items) { this.items = items; }

    public static class SaveEstimateItemRequest {
        private String itemCode;
        private String itemName;
        private String spec;
        private String unit;
        private BigDecimal quantity;
        private BigDecimal constructionPrice;
        private BigDecimal unitPrice;
        private BigDecimal discountRate;
        private BigDecimal discountAmount;
        private String remark;
        private Integer sortOrder;

        public String getItemCode() { return itemCode; }
        public void setItemCode(String itemCode) { this.itemCode = itemCode; }
        public String getItemName() { return itemName; }
        public void setItemName(String itemName) { this.itemName = itemName; }
        public String getSpec() { return spec; }
        public void setSpec(String spec) { this.spec = spec; }
        public String getUnit() { return unit; }
        public void setUnit(String unit) { this.unit = unit; }
        public BigDecimal getQuantity() { return quantity; }
        public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }
        public BigDecimal getConstructionPrice() { return constructionPrice; }
        public void setConstructionPrice(BigDecimal constructionPrice) { this.constructionPrice = constructionPrice; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
        public BigDecimal getDiscountRate() { return discountRate; }
        public void setDiscountRate(BigDecimal discountRate) { this.discountRate = discountRate; }
        public BigDecimal getDiscountAmount() { return discountAmount; }
        public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }
        public String getRemark() { return remark; }
        public void setRemark(String remark) { this.remark = remark; }
        public Integer getSortOrder() { return sortOrder; }
        public void setSortOrder(Integer sortOrder) { this.sortOrder = sortOrder; }
    }
}

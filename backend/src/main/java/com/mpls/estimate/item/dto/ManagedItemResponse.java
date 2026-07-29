package com.mpls.estimate.item.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class ManagedItemResponse {

    private final Long itemId;
    private final String itemCode;
    private final String itemName;
    private final String spec;
    private final String unit;
    private final BigDecimal constructionPrice;
    private final BigDecimal unitPrice;
    private final Integer sortOrder;
    private final String useYn;
    private final String description;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;

    public ManagedItemResponse(
            Long itemId,
            String itemCode,
            String itemName,
            String spec,
            String unit,
            BigDecimal constructionPrice,
            BigDecimal unitPrice,
            Integer sortOrder,
            String useYn,
            String description,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        this.itemId = itemId;
        this.itemCode = itemCode;
        this.itemName = itemName;
        this.spec = spec;
        this.unit = unit;
        this.constructionPrice = constructionPrice;
        this.unitPrice = unitPrice;
        this.sortOrder = sortOrder;
        this.useYn = useYn;
        this.description = description;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getItemId() {
        return itemId;
    }

    public String getItemCode() {
        return itemCode;
    }

    public String getItemName() {
        return itemName;
    }

    public String getSpec() {
        return spec;
    }

    public String getUnit() {
        return unit;
    }

    public BigDecimal getConstructionPrice() {
        return constructionPrice;
    }

    public BigDecimal getUnitPrice() {
        return unitPrice;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }

    public String getUseYn() {
        return useYn;
    }

    public String getDescription() {
        return description;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}

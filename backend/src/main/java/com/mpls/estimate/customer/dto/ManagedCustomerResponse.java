package com.mpls.estimate.customer.dto;

import java.time.LocalDateTime;

public class ManagedCustomerResponse {

    private final Long customerId;
    private final String customerName;
    private final String businessNo;
    private final String representative;
    private final String phone;
    private final String email;
    private final String address;
    private final String useYn;
    private final String memo;
    private final LocalDateTime createdAt;
    private final LocalDateTime updatedAt;

    public ManagedCustomerResponse(
            Long customerId,
            String customerName,
            String businessNo,
            String representative,
            String phone,
            String email,
            String address,
            String useYn,
            String memo,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {
        this.customerId = customerId;
        this.customerName = customerName;
        this.businessNo = businessNo;
        this.representative = representative;
        this.phone = phone;
        this.email = email;
        this.address = address;
        this.useYn = useYn;
        this.memo = memo;
        this.createdAt = createdAt;
        this.updatedAt = updatedAt;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public String getBusinessNo() {
        return businessNo;
    }

    public String getRepresentative() {
        return representative;
    }

    public String getPhone() {
        return phone;
    }

    public String getEmail() {
        return email;
    }

    public String getAddress() {
        return address;
    }

    public String getUseYn() {
        return useYn;
    }

    public String getMemo() {
        return memo;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}

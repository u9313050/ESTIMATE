package com.mpls.estimate.customer.service;

import com.mpls.estimate.customer.dto.ManagedCustomerResponse;
import com.mpls.estimate.customer.dto.SaveCustomerRequest;
import com.mpls.estimate.customer.repository.CustomerRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;

    public CustomerService(CustomerRepository customerRepository) {
        this.customerRepository = customerRepository;
    }

    public List<ManagedCustomerResponse> findCustomers() {
        return customerRepository.findAll();
    }

    public ManagedCustomerResponse createCustomer(SaveCustomerRequest request) {
        validate(request);
        Long customerId = customerRepository.insert(request);
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("고객 정보를 찾을 수 없습니다."));
    }

    public ManagedCustomerResponse updateCustomer(Long customerId, SaveCustomerRequest request) {
        if (customerId == null) {
            throw new IllegalArgumentException("고객 ID가 필요합니다.");
        }

        validate(request);
        int updated = customerRepository.update(customerId, request);
        if (updated == 0) {
            throw new IllegalArgumentException("고객 정보를 찾을 수 없습니다.");
        }

        return customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("고객 정보를 찾을 수 없습니다."));
    }

    public ManagedCustomerResponse deleteCustomer(Long customerId) {
        if (customerId == null) {
            throw new IllegalArgumentException("고객 ID가 필요합니다.");
        }

        int updated = customerRepository.deactivate(customerId);
        if (updated == 0) {
            throw new IllegalArgumentException("고객 정보를 찾을 수 없습니다.");
        }

        return customerRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("고객 정보를 찾을 수 없습니다."));
    }

    private void validate(SaveCustomerRequest request) {
        if (request == null || !StringUtils.hasText(request.getCustomerName())) {
            throw new IllegalArgumentException("고객사명을 입력하세요.");
        }

        request.setCustomerName(request.getCustomerName().trim());
        request.setBusinessNo(normalizeText(request.getBusinessNo()));
        request.setRepresentative(normalizeText(request.getRepresentative()));
        request.setPhone(normalizeText(request.getPhone()));
        request.setEmail(normalizeText(request.getEmail()));
        request.setAddress(normalizeText(request.getAddress()));
        request.setUseYn(StringUtils.hasText(request.getUseYn()) ? request.getUseYn().trim().toUpperCase() : "Y");
        request.setMemo(normalizeText(request.getMemo()));

        if (!"Y".equals(request.getUseYn()) && !"N".equals(request.getUseYn())) {
            throw new IllegalArgumentException("사용여부는 Y 또는 N만 선택할 수 있습니다.");
        }
    }

    private String normalizeText(String value) {
        return StringUtils.hasText(value) ? value.trim() : null;
    }
}

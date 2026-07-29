package com.mpls.estimate.customer.controller;

import com.mpls.estimate.common.response.ApiResponse;
import com.mpls.estimate.common.security.PermissionGuard;
import com.mpls.estimate.customer.dto.ManagedCustomerResponse;
import com.mpls.estimate.customer.dto.SaveCustomerRequest;
import com.mpls.estimate.customer.service.CustomerService;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {

    private final CustomerService customerService;
    private final PermissionGuard permissionGuard;

    public CustomerController(CustomerService customerService, PermissionGuard permissionGuard) {
        this.customerService = customerService;
        this.permissionGuard = permissionGuard;
    }

    @GetMapping
    public ApiResponse<List<ManagedCustomerResponse>> findCustomers(@RequestHeader(value = "Authorization", required = false) String authorization) {
        permissionGuard.requireRead(authorization, "/customers");
        return ApiResponse.ok("조회되었습니다.", customerService.findCustomers());
    }

    @PostMapping
    public ApiResponse<ManagedCustomerResponse> createCustomer(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody SaveCustomerRequest request
    ) {
        permissionGuard.requireSave(authorization, "/customers");
        return ApiResponse.ok("저장되었습니다.", customerService.createCustomer(request));
    }

    @PutMapping("/{customerId}")
    public ApiResponse<ManagedCustomerResponse> updateCustomer(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long customerId,
            @RequestBody SaveCustomerRequest request
    ) {
        permissionGuard.requireSave(authorization, "/customers");
        return ApiResponse.ok("저장되었습니다.", customerService.updateCustomer(customerId, request));
    }

    @DeleteMapping("/{customerId}")
    public ApiResponse<ManagedCustomerResponse> deleteCustomer(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long customerId
    ) {
        permissionGuard.requireDelete(authorization, "/customers");
        return ApiResponse.ok("삭제되었습니다.", customerService.deleteCustomer(customerId));
    }
}

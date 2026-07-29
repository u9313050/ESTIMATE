package com.mpls.estimate.item.controller;

import com.mpls.estimate.common.response.ApiResponse;
import com.mpls.estimate.common.security.PermissionGuard;
import com.mpls.estimate.item.dto.ManagedItemResponse;
import com.mpls.estimate.item.dto.SaveItemRequest;
import com.mpls.estimate.item.service.ItemService;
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
@RequestMapping("/api/items")
public class ItemController {

    private final ItemService itemService;
    private final PermissionGuard permissionGuard;

    public ItemController(ItemService itemService, PermissionGuard permissionGuard) {
        this.itemService = itemService;
        this.permissionGuard = permissionGuard;
    }

    @GetMapping
    public ApiResponse<List<ManagedItemResponse>> findItems(@RequestHeader(value = "Authorization", required = false) String authorization) {
        permissionGuard.requireRead(authorization, "/items");
        return ApiResponse.ok("조회되었습니다.", itemService.findItems());
    }

    @PostMapping
    public ApiResponse<ManagedItemResponse> createItem(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @RequestBody SaveItemRequest request
    ) {
        permissionGuard.requireSave(authorization, "/items");
        return ApiResponse.ok("저장되었습니다.", itemService.createItem(request));
    }

    @PutMapping("/{itemId}")
    public ApiResponse<ManagedItemResponse> updateItem(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long itemId,
            @RequestBody SaveItemRequest request
    ) {
        permissionGuard.requireSave(authorization, "/items");
        return ApiResponse.ok("저장되었습니다.", itemService.updateItem(itemId, request));
    }

    @DeleteMapping("/{itemId}")
    public ApiResponse<ManagedItemResponse> deleteItem(
            @RequestHeader(value = "Authorization", required = false) String authorization,
            @PathVariable Long itemId
    ) {
        permissionGuard.requireDelete(authorization, "/items");
        return ApiResponse.ok("삭제되었습니다.", itemService.deleteItem(itemId));
    }
}

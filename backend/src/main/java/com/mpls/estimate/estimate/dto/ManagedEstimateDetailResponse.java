package com.mpls.estimate.estimate.dto;

import java.util.List;

public class ManagedEstimateDetailResponse {
    private final ManagedEstimateResponse estimate;
    private final List<SaveEstimateRequest.SaveEstimateItemRequest> items;

    public ManagedEstimateDetailResponse(ManagedEstimateResponse estimate, List<SaveEstimateRequest.SaveEstimateItemRequest> items) {
        this.estimate = estimate;
        this.items = items;
    }

    public ManagedEstimateResponse getEstimate() { return estimate; }
    public List<SaveEstimateRequest.SaveEstimateItemRequest> getItems() { return items; }
}

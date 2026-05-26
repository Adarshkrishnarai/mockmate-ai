package com.mockmate.dto;

import jakarta.validation.constraints.NotBlank;

public class SubscriptionRequest {
    @NotBlank(message = "Plan name is required")
    private String plan; // e.g., "PREMIUM"

    public SubscriptionRequest() {}

    public String getPlan() { return plan; }
    public void setPlan(String plan) { this.plan = plan; }
}

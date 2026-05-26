package com.mockmate.controller;

import com.mockmate.dto.ApiResponse;
import com.mockmate.entity.Subscription;
import com.mockmate.security.UserPrincipal;
import com.mockmate.service.SubscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/subscriptions")
public class SubscriptionController {

    @Autowired
    private SubscriptionService subscriptionService;

    @GetMapping("/active")
    public ResponseEntity<ApiResponse<Subscription>> getActiveSubscription(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        Subscription subscription = subscriptionService.getActiveSubscription(userPrincipal.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, "Active subscription details fetched successfully!", subscription));
    }

    @PostMapping("/cancel")
    public ResponseEntity<ApiResponse<Subscription>> cancelSubscription(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        Subscription subscription = subscriptionService.cancelSubscription(userPrincipal.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, "Subscription cancelled successfully!", subscription));
    }
}

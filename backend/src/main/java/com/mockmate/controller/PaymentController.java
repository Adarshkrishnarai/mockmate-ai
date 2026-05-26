package com.mockmate.controller;

import com.mockmate.dto.ApiResponse;
import com.mockmate.dto.PaymentVerificationRequest;
import com.mockmate.dto.SubscriptionRequest;
import com.mockmate.entity.Payment;
import com.mockmate.security.UserPrincipal;
import com.mockmate.service.PaymentService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createOrder(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody SubscriptionRequest request) {
        
        BigDecimal amount = new BigDecimal("999.00"); // Premium standard monthly price
        Map<String, Object> orderDetails = paymentService.createOrder(userPrincipal.getId(), amount);
        return ResponseEntity.ok(new ApiResponse<>(true, "Razorpay Order ID created successfully!", orderDetails));
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<Payment>> verifyPayment(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody PaymentVerificationRequest request) {
        
        Payment payment = paymentService.verifyPayment(userPrincipal.getId(), request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Payment verification successful! Account upgraded to PREMIUM.", payment));
    }

    @PostMapping("/webhook")
    public ResponseEntity<Void> handleWebhook(
            @RequestBody String payload,
            @RequestHeader(value = "X-Razorpay-Signature", required = false) String signature) {
        
        paymentService.handleWebhook(payload, signature);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<Payment>>> getPaymentHistory(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<Payment> history = paymentService.getUserPayments(userPrincipal.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, "Payment transactions history retrieved successfully!", history));
    }
}

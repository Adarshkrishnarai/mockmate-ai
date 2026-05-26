package com.mockmate.controller;

import com.mockmate.dto.ApiResponse;
import com.mockmate.entity.Payment;
import com.mockmate.entity.User;
import com.mockmate.repository.InterviewRepository;
import com.mockmate.repository.PaymentRepository;
import com.mockmate.repository.UserRepository;
import com.mockmate.service.PaymentService;
import com.mockmate.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private PaymentService paymentService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private InterviewRepository interviewRepository;

    @GetMapping("/users")
    public ResponseEntity<ApiResponse<List<User>>> getAllUsers() {
        List<User> users = userService.getAllUsers();
        return ResponseEntity.ok(new ApiResponse<>(true, "All users fetched successfully!", users));
    }

    @PostMapping("/users/{id}/block")
    public ResponseEntity<ApiResponse<User>> blockUser(
            @PathVariable Long id,
            @RequestParam boolean block) {
        User user = userService.blockUser(id, block);
        String action = block ? "blocked" : "unblocked";
        return ResponseEntity.ok(new ApiResponse<>(true, "User " + action + " successfully!", user));
    }

    @GetMapping("/payments")
    public ResponseEntity<ApiResponse<List<Payment>>> getAllPayments() {
        List<Payment> payments = paymentService.getAllPayments();
        return ResponseEntity.ok(new ApiResponse<>(true, "All transaction records fetched successfully!", payments));
    }

    @GetMapping("/analytics")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminAnalytics() {
        long totalUsers = userRepository.count();
        
        List<Payment> successfulPayments = paymentRepository.findAll().stream()
                .filter(p -> "SUCCESS".equals(p.getStatus()))
                .collect(Collectors.toList());
        
        BigDecimal totalRevenue = successfulPayments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        long premiumSubscriptionsCount = successfulPayments.size(); 
        
        List<Object[]> categoryCountsRaw = interviewRepository.countInterviewsByCategory();
        Map<String, Long> categoryCounts = new HashMap<>();
        for (Object[] row : categoryCountsRaw) {
            categoryCounts.put(row[0].toString(), (Long) row[1]);
        }

        List<Object[]> trafficRaw = interviewRepository.countInterviewsByDate();
        Map<String, Long> traffic = new HashMap<>();
        for (Object[] row : trafficRaw) {
            traffic.put(row[0].toString(), (Long) row[1]);
        }

        Map<String, Object> analytics = new HashMap<>();
        analytics.put("totalUsers", totalUsers);
        analytics.put("totalRevenue", totalRevenue);
        analytics.put("premiumUsers", premiumSubscriptionsCount);
        analytics.put("categoryCounts", categoryCounts);
        analytics.put("trafficTrend", traffic);

        return ResponseEntity.ok(new ApiResponse<>(true, "Admin analytics dashboard loaded successfully!", analytics));
    }
}

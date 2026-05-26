package com.mockmate.controller;

import com.mockmate.dto.ApiResponse;
import com.mockmate.dto.DashboardStats;
import com.mockmate.entity.Interview;
import com.mockmate.entity.Subscription;
import com.mockmate.entity.User;
import com.mockmate.repository.InterviewRepository;
import com.mockmate.repository.UserRepository;
import com.mockmate.security.UserPrincipal;
import com.mockmate.service.SubscriptionService;
import com.mockmate.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService userService;

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<User>> getCurrentUser(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User user = userService.getUserProfile(userPrincipal.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, "Profile details fetched successfully!", user));
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<ApiResponse<List<User>>> getLeaderboard() {
        List<User> leaderboard = userRepository.findTop10ByOrderByStreakDesc();
        return ResponseEntity.ok(new ApiResponse<>(true, "Leaderboard fetched successfully!", leaderboard));
    }

    @GetMapping("/me/dashboard")
    public ResponseEntity<ApiResponse<DashboardStats>> getDashboardStats(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        User user = userService.getUserProfile(userPrincipal.getId());
        Subscription subscription = subscriptionService.getActiveSubscription(userPrincipal.getId());
        
        List<Interview> interviews = interviewRepository.findByUserIdOrderByCreatedAtDesc(userPrincipal.getId());
        
        long totalInterviews = interviews.size();
        
        double avgScore = interviews.stream()
                .filter(i -> i.getResult() != null)
                .mapToInt(i -> i.getResult().getOverallScore())
                .average()
                .orElse(0.0);
        
        Map<String, Long> categoryDistribution = interviews.stream()
                .collect(Collectors.groupingBy(Interview::getCategory, Collectors.counting()));
        
        List<DashboardStats.RecentInterviewDTO> recent = interviews.stream()
                .limit(5)
                .map(i -> new DashboardStats.RecentInterviewDTO(
                        i.getId(),
                        i.getCategory(),
                        i.getDifficulty(),
                        i.getResult() != null ? i.getResult().getOverallScore() : 0,
                        i.getCreatedAt()
                ))
                .collect(Collectors.toList());

        DashboardStats stats = new DashboardStats();
        stats.setTotalInterviews(totalInterviews);
        stats.setAverageScore(Math.round(avgScore * 10.0) / 10.0); // round to 1 decimal
        stats.setStreakDays(user.getStreak());
        stats.setSubscriptionPlan(subscription.getPlan().name());
        stats.setSubscriptionStatus(subscription.getStatus());
        stats.setSubscriptionEndDate(subscription.getEndDate());
        stats.setCategoryDistribution(categoryDistribution);
        stats.setRecentInterviews(recent);

        return ResponseEntity.ok(new ApiResponse<>(true, "Dashboard stats compiled successfully!", stats));
    }
}

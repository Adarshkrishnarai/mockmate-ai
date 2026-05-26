package com.mockmate.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public class DashboardStats {
    private long totalInterviews;
    private double averageScore;
    private int streakDays;
    private String subscriptionPlan; // "FREE", "PREMIUM"
    private String subscriptionStatus; // "ACTIVE", "CANCELLED", "EXPIRED"
    private LocalDateTime subscriptionEndDate;
    private Map<String, Long> categoryDistribution;
    private List<RecentInterviewDTO> recentInterviews;

    public DashboardStats() {}

    public long getTotalInterviews() { return totalInterviews; }
    public void setTotalInterviews(long totalInterviews) { this.totalInterviews = totalInterviews; }

    public double getAverageScore() { return averageScore; }
    public void setAverageScore(double averageScore) { this.averageScore = averageScore; }

    public int getStreakDays() { return streakDays; }
    public void setStreakDays(int streakDays) { this.streakDays = streakDays; }

    public String getSubscriptionPlan() { return subscriptionPlan; }
    public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }

    public String getSubscriptionStatus() { return subscriptionStatus; }
    public void setSubscriptionStatus(String subscriptionStatus) { this.subscriptionStatus = subscriptionStatus; }

    public LocalDateTime getSubscriptionEndDate() { return subscriptionEndDate; }
    public void setSubscriptionEndDate(LocalDateTime subscriptionEndDate) { this.subscriptionEndDate = subscriptionEndDate; }

    public Map<String, Long> getCategoryDistribution() { return categoryDistribution; }
    public void setCategoryDistribution(Map<String, Long> categoryDistribution) { this.categoryDistribution = categoryDistribution; }

    public List<RecentInterviewDTO> getRecentInterviews() { return recentInterviews; }
    public void setRecentInterviews(List<RecentInterviewDTO> recentInterviews) { this.recentInterviews = recentInterviews; }

    public static class RecentInterviewDTO {
        private Long id;
        private String category;
        private String difficulty;
        private int overallScore;
        private LocalDateTime date;

        public RecentInterviewDTO() {}

        public RecentInterviewDTO(Long id, String category, String difficulty, int overallScore, LocalDateTime date) {
            this.id = id;
            this.category = category;
            this.difficulty = difficulty;
            this.overallScore = overallScore;
            this.date = date;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }

        public String getCategory() { return category; }
        public void setCategory(String category) { this.category = category; }

        public String getDifficulty() { return difficulty; }
        public void setDifficulty(String difficulty) { this.difficulty = difficulty; }

        public int getOverallScore() { return overallScore; }
        public void setOverallScore(int overallScore) { this.overallScore = overallScore; }

        public LocalDateTime getDate() { return date; }
        public void setDate(LocalDateTime date) { this.date = date; }
    }
}

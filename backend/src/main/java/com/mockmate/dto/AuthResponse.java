package com.mockmate.dto;

import java.util.List;

public class AuthResponse {
    private String accessToken;
    private String tokenType = "Bearer";
    private Long id;
    private String name;
    private String email;
    private List<String> roles;
    private String subscriptionPlan; // "FREE", "PREMIUM"

    public AuthResponse() {}

    public AuthResponse(String accessToken, Long id, String name, String email, List<String> roles, String subscriptionPlan) {
        this.accessToken = accessToken;
        this.id = id;
        this.name = name;
        this.email = email;
        this.roles = roles;
        this.subscriptionPlan = subscriptionPlan;
    }

    // Getters and Setters
    public String getAccessToken() { return accessToken; }
    public void setAccessToken(String accessToken) { this.accessToken = accessToken; }

    public String getTokenType() { return tokenType; }
    public void setTokenType(String tokenType) { this.tokenType = tokenType; }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public List<String> getRoles() { return roles; }
    public void setRoles(List<String> roles) { this.roles = roles; }

    public String getSubscriptionPlan() { return subscriptionPlan; }
    public void setSubscriptionPlan(String subscriptionPlan) { this.subscriptionPlan = subscriptionPlan; }
}

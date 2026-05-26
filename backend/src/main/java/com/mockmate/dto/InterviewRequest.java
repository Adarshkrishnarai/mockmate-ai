package com.mockmate.dto;

import jakarta.validation.constraints.NotBlank;

public class InterviewRequest {
    @NotBlank(message = "Category is required")
    private String category; // 'JAVA', 'DSA', 'HR', 'ML', 'SYSTEM_DESIGN'

    @NotBlank(message = "Difficulty is required")
    private String difficulty; // 'EASY', 'MEDIUM', 'HARD'

    public InterviewRequest() {}

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getDifficulty() { return difficulty; }
    public void setDifficulty(String difficulty) { this.difficulty = difficulty; }
}

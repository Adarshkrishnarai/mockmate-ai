package com.mockmate.controller;

import com.mockmate.dto.AnswerSubmission;
import com.mockmate.dto.ApiResponse;
import com.mockmate.dto.InterviewRequest;
import com.mockmate.entity.Interview;
import com.mockmate.entity.InterviewResult;
import com.mockmate.entity.User;
import com.mockmate.security.UserPrincipal;
import com.mockmate.service.InterviewService;
import com.mockmate.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/interviews")
public class InterviewController {

    @Autowired
    private InterviewService interviewService;

    @Autowired
    private UserService userService;

    @PostMapping("/start")
    public ResponseEntity<ApiResponse<Interview>> startInterview(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @Valid @RequestBody InterviewRequest request) {
        
        User user = userService.getUserProfile(userPrincipal.getId());
        Interview interview = interviewService.startInterview(user, request);
        return ResponseEntity.ok(new ApiResponse<>(true, "Interview session generated successfully!", interview));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<ApiResponse<InterviewResult>> submitAnswers(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestBody List<AnswerSubmission> submissions) {
        
        User user = userService.getUserProfile(userPrincipal.getId());
        InterviewResult result = interviewService.submitAnswers(id, user, submissions);
        return ResponseEntity.ok(new ApiResponse<>(true, "Answers evaluated and scored successfully!", result));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<Interview>> getInterview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserPrincipal userPrincipal) {
        
        Interview interview = interviewService.getInterviewById(id, userPrincipal.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, "Interview details retrieved successfully!", interview));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<Page<Interview>>> getHistory(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<Interview> history = interviewService.getUserInterviews(userPrincipal.getId(), pageable);
        return ResponseEntity.ok(new ApiResponse<>(true, "Interview history retrieved successfully!", history));
    }
}

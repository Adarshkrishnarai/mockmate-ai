package com.mockmate.controller;

import com.mockmate.dto.ApiResponse;
import com.mockmate.entity.Resume;
import com.mockmate.entity.User;
import com.mockmate.security.UserPrincipal;
import com.mockmate.service.ResumeService;
import com.mockmate.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/resumes")
public class ResumeController {

    @Autowired
    private ResumeService resumeService;

    @Autowired
    private UserService userService;

    @PostMapping("/analyze")
    public ResponseEntity<ApiResponse<Resume>> analyzeResume(
            @AuthenticationPrincipal UserPrincipal userPrincipal,
            @RequestParam("file") MultipartFile file) {
        
        User user = userService.getUserProfile(userPrincipal.getId());
        Resume resume = resumeService.analyzeResume(user, file);
        return ResponseEntity.ok(new ApiResponse<>(true, "Resume ATS analysis completed successfully!", resume));
    }

    @GetMapping("/history")
    public ResponseEntity<ApiResponse<List<Resume>>> getHistory(@AuthenticationPrincipal UserPrincipal userPrincipal) {
        List<Resume> history = resumeService.getUserResumes(userPrincipal.getId());
        return ResponseEntity.ok(new ApiResponse<>(true, "Resume upload history fetched successfully!", history));
    }
}

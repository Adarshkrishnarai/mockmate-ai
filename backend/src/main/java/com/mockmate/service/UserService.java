package com.mockmate.service;

import com.mockmate.dto.ForgotPasswordRequest;
import com.mockmate.dto.ResetPasswordRequest;
import com.mockmate.dto.SignUpRequest;
import com.mockmate.entity.Role;
import com.mockmate.entity.RoleName;
import com.mockmate.entity.Subscription;
import com.mockmate.entity.SubscriptionPlan;
import com.mockmate.entity.User;
import com.mockmate.exception.BadRequestException;
import com.mockmate.exception.ResourceNotFoundException;
import com.mockmate.repository.RoleRepository;
import com.mockmate.repository.SubscriptionRepository;
import com.mockmate.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Transactional
    public User registerUser(SignUpRequest signUpRequest) {
        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            throw new BadRequestException("Email address already in use.");
        }

        User user = new User();
        user.setName(signUpRequest.getName());
        user.setEmail(signUpRequest.getEmail());
        user.setPassword(passwordEncoder.encode(signUpRequest.getPassword()));
        user.setProvider("local");

        Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                .orElseThrow(() -> new RuntimeException("Default User Role not set."));
        user.setRoles(Collections.singleton(userRole));

        User savedUser = userRepository.save(user);

        // Provision standard FREE subscription
        Subscription subscription = new Subscription(savedUser, SubscriptionPlan.FREE, "ACTIVE", LocalDateTime.now(), null);
        subscriptionRepository.save(subscription);

        return savedUser;
    }

    public User getUserProfile(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
    }

    @Transactional
    public void updateStreak(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        LocalDate today = LocalDate.now();
        LocalDate lastActive = user.getLastActiveDate();

        if (lastActive == null) {
            user.setStreak(1);
        } else if (lastActive.equals(today.minusDays(1))) {
            user.setStreak(user.getStreak() + 1);
        } else if (!lastActive.equals(today)) {
            // More than 1 day has passed, reset streak
            user.setStreak(1);
        }
        
        user.setLastActiveDate(today);
        userRepository.save(user);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("No account registered with email: " + request.getEmail()));

        // Generate reset token valid for 15 minutes
        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);

        emailService.sendPasswordResetEmail(user.getEmail(), token, frontendUrl);
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        User user = userRepository.findByResetToken(request.getToken())
                .orElseThrow(() -> new BadRequestException("Invalid or expired password reset token"));

        if (user.getResetTokenExpiry().isBefore(LocalDateTime.now())) {
            throw new BadRequestException("Password reset token has expired");
        }

        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
    }

    // --- Admin Operations ---

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User blockUser(Long id, boolean block) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + id));
        user.setBlocked(block);
        return userRepository.save(user);
    }
}

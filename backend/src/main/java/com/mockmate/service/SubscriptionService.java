package com.mockmate.service;

import com.mockmate.entity.Subscription;
import com.mockmate.entity.SubscriptionPlan;
import com.mockmate.entity.User;
import com.mockmate.exception.ResourceNotFoundException;
import com.mockmate.repository.SubscriptionRepository;
import com.mockmate.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class SubscriptionService {

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private UserRepository userRepository;

    public Subscription getActiveSubscription(Long userId) {
        return subscriptionRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, "ACTIVE")
                .orElseGet(() -> {
                    User user = userRepository.findById(userId)
                            .orElseThrow(() -> new ResourceNotFoundException("User not found"));
                    Subscription freeSub = new Subscription(user, SubscriptionPlan.FREE, "ACTIVE", LocalDateTime.now(), null);
                    return subscriptionRepository.save(freeSub);
                });
    }

    public boolean isPremium(Long userId) {
        Subscription activeSub = getActiveSubscription(userId);
        return activeSub.getPlan() == SubscriptionPlan.PREMIUM && "ACTIVE".equals(activeSub.getStatus());
    }

    @Transactional
    public Subscription upgradeToPremium(Long userId, String razorpaySubscriptionId, String signature) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        subscriptionRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, "ACTIVE")
                .ifPresent(sub -> {
                    sub.setStatus("CANCELLED");
                    subscriptionRepository.save(sub);
                });

        Subscription newSub = new Subscription();
        newSub.setUser(user);
        newSub.setPlan(SubscriptionPlan.PREMIUM);
        newSub.setStatus("ACTIVE");
        newSub.setStartDate(LocalDateTime.now());
        newSub.setEndDate(LocalDateTime.now().plusMonths(1)); // 1 month validity
        newSub.setRazorpaySubscriptionId(razorpaySubscriptionId);
        newSub.setRazorpaySignature(signature);

        return subscriptionRepository.save(newSub);
    }

    @Transactional
    public Subscription cancelSubscription(Long userId) {
        Subscription sub = subscriptionRepository.findFirstByUserIdAndStatusOrderByCreatedAtDesc(userId, "ACTIVE")
                .orElseThrow(() -> new ResourceNotFoundException("No active subscription found"));

        sub.setStatus("CANCELLED");
        return subscriptionRepository.save(sub);
    }
}

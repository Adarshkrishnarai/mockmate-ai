package com.mockmate.security.oauth2;

import com.mockmate.entity.Role;
import com.mockmate.entity.RoleName;
import com.mockmate.entity.Subscription;
import com.mockmate.entity.SubscriptionPlan;
import com.mockmate.entity.User;
import com.mockmate.repository.RoleRepository;
import com.mockmate.repository.SubscriptionRepository;
import com.mockmate.repository.UserRepository;
import com.mockmate.security.JwtTokenProvider;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;

@Component
public class OAuth2LoginSuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private JwtTokenProvider tokenProvider;

    @Value("${app.frontend.url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication)
            throws IOException, ServletException {
        
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        String googleId = oAuth2User.getAttribute("sub");

        Optional<User> userOptional = userRepository.findByEmail(email);
        User user;
        if (userOptional.isPresent()) {
            user = userOptional.get();
            if (!user.getProvider().equals("google")) {
                user.setProvider("google");
                user.setProviderId(googleId);
                userRepository.save(user);
            }
        } else {
            user = new User();
            user.setEmail(email);
            user.setName(name != null ? name : "Google User");
            user.setProvider("google");
            user.setProviderId(googleId);

            Role userRole = roleRepository.findByName(RoleName.ROLE_USER)
                    .orElseThrow(() -> new RuntimeException("Default User Role not set."));
            user.setRoles(Collections.singleton(userRole));

            User savedUser = userRepository.save(user);

            // Create free plan subscription
            Subscription subscription = new Subscription(savedUser, SubscriptionPlan.FREE, "ACTIVE", LocalDateTime.now(), null);
            subscriptionRepository.save(subscription);
            user = savedUser;
        }

        if (user.isBlocked()) {
            response.sendRedirect(frontendUrl + "/login?error=blocked");
            return;
        }

        String token = tokenProvider.generateTokenFromUserId(user.getId());
        response.sendRedirect(frontendUrl + "/oauth2/redirect?token=" + token);
    }
}

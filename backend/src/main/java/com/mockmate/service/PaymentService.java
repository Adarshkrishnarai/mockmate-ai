package com.mockmate.service;

import com.mockmate.config.RazorpayConfig;
import com.mockmate.dto.PaymentVerificationRequest;
import com.mockmate.entity.Payment;
import com.mockmate.entity.User;
import com.mockmate.exception.BadRequestException;
import com.mockmate.exception.ResourceNotFoundException;
import com.mockmate.repository.PaymentRepository;
import com.mockmate.repository.UserRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentService {

    private static final Logger logger = LoggerFactory.getLogger(PaymentService.class);

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private RazorpayConfig razorpayConfig;

    @Value("${razorpay.webhook.secret:}")
    private String webhookSecret;

    @Transactional
    public Map<String, Object> createOrder(Long userId, BigDecimal amount) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String orderId;
        String keyId = razorpayConfig.getKeyId();
        String keySecret = razorpayConfig.getKeySecret();

        // Check if API keys are set to placeholders
        boolean isMock = keyId == null || keyId.trim().isEmpty() || keyId.startsWith("YOUR_");

        if (isMock) {
            // Generate a mock order ID
            orderId = "order_mock_" + UUID.randomUUID().toString().substring(0, 12);
            logger.info("Razorpay keys missing or default. Mocking payment order: {}", orderId);
        } else {
            try {
                RazorpayClient client = new RazorpayClient(keyId, keySecret);
                
                JSONObject orderRequest = new JSONObject();
                orderRequest.put("amount", amount.multiply(new BigDecimal(100)).intValue()); // amount in paisa
                orderRequest.put("currency", "INR");
                orderRequest.put("receipt", "txn_" + UUID.randomUUID().toString().substring(0, 8));

                Order order = client.orders.create(orderRequest);
                orderId = order.get("id");
            } catch (Exception ex) {
                logger.error("Razorpay order creation failed: {}. Falling back to mock order.", ex.getMessage());
                orderId = "order_mock_" + UUID.randomUUID().toString().substring(0, 12);
                isMock = true;
            }
        }

        // Save PENDING payment trace
        Payment payment = new Payment(user, orderId, amount, "PENDING");
        paymentRepository.save(payment);

        Map<String, Object> response = new HashMap<>();
        response.put("keyId", isMock ? "rzp_test_mockkey123" : keyId);
        response.put("orderId", orderId);
        response.put("amount", amount.multiply(new BigDecimal(100)).intValue());
        response.put("currency", "INR");
        response.put("isMock", isMock);

        return response;
    }

    @Transactional
    public Payment verifyPayment(Long userId, PaymentVerificationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Payment record not found for order: " + request.getRazorpayOrderId()));

        // Verification signature check
        String keySecret = razorpayConfig.getKeySecret();
        boolean isMock = request.getRazorpayOrderId().startsWith("order_mock_");

        if (!isMock && keySecret != null && !keySecret.trim().isEmpty() && !keySecret.startsWith("YOUR_")) {
            String signatureData = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
            boolean isValid = calculateHMACSHA256(signatureData, keySecret).equals(request.getRazorpaySignature());
            
            if (!isValid) {
                payment.setStatus("FAILED");
                paymentRepository.save(payment);
                throw new BadRequestException("Invalid payment signature verification failed.");
            }
        } else {
            logger.info("Bypassing signature check for mock payment validation.");
        }

        // Complete payment registration
        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setStatus("SUCCESS");
        Payment savedPayment = paymentRepository.save(payment);

        // Upgrade user
        subscriptionService.upgradeToPremium(user.getId(), request.getRazorpayPaymentId(), request.getRazorpaySignature());

        // Send payment invoice email
        emailService.sendPaymentReceiptEmail(
                user.getEmail(),
                user.getName(),
                "PREMIUM PLAN (1 Month)",
                request.getRazorpayPaymentId(),
                payment.getAmount().toString()
        );

        return savedPayment;
    }

    @Transactional
    public void handleWebhook(String payload, String signature) {
        // Validate webhook signature if secret exists
        if (webhookSecret != null && !webhookSecret.trim().isEmpty() && !webhookSecret.startsWith("YOUR_")) {
            String expectedSignature = calculateHMACSHA256(payload, webhookSecret);
            if (!expectedSignature.equals(signature)) {
                logger.error("Invalid Razorpay Webhook signature");
                throw new BadRequestException("Invalid webhook signature");
            }
        }

        try {
            JSONObject json = new JSONObject(payload);
            String event = json.optString("event");
            
            if ("payment.captured".equals(event)) {
                JSONObject paymentEntity = json.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");
                String orderId = paymentEntity.getString("order_id");
                String paymentId = paymentEntity.getString("id");
                
                Payment payment = paymentRepository.findByRazorpayOrderId(orderId).orElse(null);
                if (payment != null && "PENDING".equals(payment.getStatus())) {
                    payment.setStatus("SUCCESS");
                    payment.setRazorpayPaymentId(paymentId);
                    paymentRepository.save(payment);

                    // Upgrade User
                    subscriptionService.upgradeToPremium(payment.getUser().getId(), paymentId, "webhook_generated");
                    logger.info("Subscription upgraded via Razorpay Webhook for Order: {}", orderId);
                }
            }
        } catch (Exception ex) {
            logger.error("Error processing Razorpay Webhook event: {}", ex.getMessage());
        }
    }

    public List<Payment> getUserPayments(Long userId) {
        return paymentRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }

    private String calculateHMACSHA256(String data, String key) {
        try {
            SecretKeySpec signingKey = new SecretKeySpec(key.getBytes(), "HmacSHA256");
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(signingKey);
            byte[] rawHmac = mac.doFinal(data.getBytes());
            
            StringBuilder hexString = new StringBuilder();
            for (byte b : rawHmac) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }
            return hexString.toString();
        } catch (Exception ex) {
            throw new RuntimeException("Failed to calculate HMAC-SHA256", ex);
        }
    }
}

package com.mockmate.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendEmail(String to, String subject, String body) {
        if (mailSender == null) {
            logger.warn("JavaMailSender is not configured. Email to {} not sent. Subject: {}. Body: \n{}", to, subject, body);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            mailSender.send(message);
            logger.info("Email successfully sent to {}", to);
        } catch (Exception ex) {
            logger.error("Failed to send email to {}: {}", to, ex.getMessage());
        }
    }

    public void sendPasswordResetEmail(String to, String token, String frontendUrl) {
        String resetUrl = frontendUrl + "/reset-password?token=" + token;
        String subject = "Reset Your Password - MockMate AI";
        String body = "Hello,\n\n"
                + "We received a request to reset your password. Please click the link below to set a new password. "
                + "This link will expire in 15 minutes.\n\n"
                + resetUrl + "\n\n"
                + "If you did not request this, please ignore this email.\n\n"
                + "Best regards,\n"
                + "The MockMate AI Team";
        sendEmail(to, subject, body);
    }

    public void sendInterviewReportEmail(String to, String userName, String category, String difficulty, int score, String summary) {
        String subject = "Your AI Mock Interview Report - MockMate AI";
        String body = "Hello " + userName + ",\n\n"
                + "Congratulations on completing your AI Mock Interview!\n\n"
                + "Interview Details:\n"
                + "- Category: " + category + "\n"
                + "- Difficulty: " + difficulty + "\n"
                + "- Overall Score: " + score + "/100\n\n"
                + "AI Evaluation Summary:\n"
                + summary + "\n\n"
                + "Log in to MockMate AI to view full question-by-question feedback and suggestions.\n\n"
                + "Keep practicing and good luck!\n\n"
                + "Best regards,\n"
                + "The MockMate AI Team";
        sendEmail(to, subject, body);
    }

    public void sendPaymentReceiptEmail(String to, String userName, String plan, String paymentId, String amount) {
        String subject = "Payment Confirmation & Receipt - MockMate AI";
        String body = "Hello " + userName + ",\n\n"
                + "Thank you for subscribing to MockMate AI Premium!\n\n"
                + "Payment Details:\n"
                + "- Plan: " + plan + "\n"
                + "- Razorpay Payment ID: " + paymentId + "\n"
                + "- Paid Amount: " + amount + " INR\n"
                + "- Status: SUCCESS\n\n"
                + "Your account has been upgraded to PREMIUM. You now have unlimited interviews, resume analysis, and advanced performance analytics!\n\n"
                + "If you have any questions, feel free to reply to this email.\n\n"
                + "Best regards,\n"
                + "The MockMate AI Team";
        sendEmail(to, subject, body);
    }
}

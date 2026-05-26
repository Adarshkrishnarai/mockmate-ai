package com.mockmate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mockmate.dto.AnswerSubmission;
import com.mockmate.dto.InterviewRequest;
import com.mockmate.entity.Interview;
import com.mockmate.entity.InterviewQuestion;
import com.mockmate.entity.InterviewResult;
import com.mockmate.entity.Subscription;
import com.mockmate.entity.SubscriptionPlan;
import com.mockmate.entity.User;
import com.mockmate.exception.BadRequestException;
import com.mockmate.exception.ResourceNotFoundException;
import com.mockmate.repository.InterviewQuestionRepository;
import com.mockmate.repository.InterviewRepository;
import com.mockmate.repository.InterviewResultRepository;
import com.mockmate.repository.SubscriptionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class InterviewService {

    @Autowired
    private InterviewRepository interviewRepository;

    @Autowired
    private InterviewQuestionRepository interviewQuestionRepository;

    @Autowired
    private InterviewResultRepository interviewResultRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private AIService aiService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Transactional
    public Interview startInterview(User user, InterviewRequest request) {
        // Enforce Free Tier Limits: 2 interviews per day
        Subscription activeSub = subscriptionRepository
                .findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), "ACTIVE")
                .orElse(null);

        boolean isPremium = activeSub != null && activeSub.getPlan() == SubscriptionPlan.PREMIUM;

        if (!isPremium) {
            long todayCount = interviewRepository.countInterviewsCreatedTodayByUserId(user.getId());
            if (todayCount >= 2) {
                throw new BadRequestException("Daily limit reached (2 interviews/day for Free users). Please upgrade to Premium for unlimited mock sessions!");
            }
        }

        // Initialize interview
        Interview interview = new Interview(user, request.getCategory().toUpperCase(), request.getDifficulty().toUpperCase(), "STARTED");
        Interview savedInterview = interviewRepository.save(interview);

        // Generate questions using AI
        int questionCount = isPremium ? 3 : 2; // Premium gets 3 questions, Free gets 2
        String questionsJson = aiService.generateQuestions(request.getCategory(), request.getDifficulty(), questionCount);

        try {
            JsonNode arrayNode = objectMapper.readTree(questionsJson);
            List<InterviewQuestion> questionsList = new ArrayList<>();
            for (JsonNode node : arrayNode) {
                String questionText = node.path("questionText").asText();
                String sampleAnswer = node.path("sampleAnswer").asText();
                
                InterviewQuestion question = new InterviewQuestion(savedInterview, questionText, sampleAnswer);
                questionsList.add(question);
            }
            interviewQuestionRepository.saveAll(questionsList);
            savedInterview.setQuestions(questionsList);
        } catch (Exception ex) {
            throw new RuntimeException("Failed to generate or parse interview questions. Details: " + ex.getMessage(), ex);
        }

        // Update streak
        userService.updateStreak(user.getId());

        return savedInterview;
    }

    @Transactional
    public InterviewResult submitAnswers(Long interviewId, User user, List<AnswerSubmission> submissions) {
        Interview interview = interviewRepository.findById(interviewId)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + interviewId));

        if (!interview.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("Unauthorized access to this interview session.");
        }

        if ("COMPLETED".equals(interview.getStatus())) {
            throw new BadRequestException("This interview session has already been completed and graded.");
        }

        // Map submissions to questions
        List<InterviewQuestion> questions = interview.getQuestions();
        Map<Long, InterviewQuestion> questionMap = new HashMap<>();
        for (InterviewQuestion q : questions) {
            questionMap.put(q.getId(), q);
        }

        // Prepare JSON for AI evaluation
        List<Map<String, Object>> promptDetails = new ArrayList<>();
        for (AnswerSubmission sub : submissions) {
            InterviewQuestion q = questionMap.get(sub.getQuestionId());
            if (q != null) {
                q.setUserAnswer(sub.getUserAnswer());
                
                Map<String, Object> map = new HashMap<>();
                map.put("questionId", q.getId());
                map.put("questionText", q.getQuestionText());
                map.put("sampleAnswer", q.getSampleAnswer());
                map.put("userAnswer", sub.getUserAnswer() != null ? sub.getUserAnswer() : "");
                promptDetails.add(map);
            }
        }
        interviewQuestionRepository.saveAll(questions);

        // Grade via AI
        String evaluationJson;
        try {
            evaluationJson = aiService.evaluateAnswers(interview.getCategory(), interview.getDifficulty(), objectMapper.writeValueAsString(promptDetails));
            JsonNode rootNode = objectMapper.readTree(evaluationJson);

            int overallScore = rootNode.path("overallScore").asInt();
            String summary = rootNode.path("summary").asText();
            String strengths = rootNode.path("strengths").asText();
            String weaknesses = rootNode.path("weaknesses").asText();

            // Save overall result
            InterviewResult result = new InterviewResult(interview, overallScore, summary, strengths, weaknesses);
            InterviewResult savedResult = interviewResultRepository.save(result);

            // Update individual question feedback and scores
            JsonNode questionsArray = rootNode.path("questions");
            for (JsonNode qNode : questionsArray) {
                Long questionId = qNode.path("questionId").asLong();
                int score = qNode.path("score").asInt();
                String feedback = qNode.path("feedback").asText();

                InterviewQuestion q = questionMap.get(questionId);
                if (q != null) {
                    q.setScore(score);
                    q.setFeedback(feedback);
                }
            }
            interviewQuestionRepository.saveAll(questions);

            // Update status
            interview.setStatus("COMPLETED");
            interview.setResult(savedResult);
            interviewRepository.save(interview);

            // Send notification email
            emailService.sendInterviewReportEmail(
                    user.getEmail(),
                    user.getName(),
                    interview.getCategory(),
                    interview.getDifficulty(),
                    overallScore,
                    summary
            );

            return savedResult;

        } catch (Exception ex) {
            throw new RuntimeException("Failed to grade answers using AI: " + ex.getMessage(), ex);
        }
    }

    public Interview getInterviewById(Long id, Long userId) {
        Interview interview = interviewRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Interview not found with id: " + id));

        if (!interview.getUser().getId().equals(userId)) {
            throw new BadRequestException("Unauthorized access to this interview.");
        }
        return interview;
    }

    public Page<Interview> getUserInterviews(Long userId, Pageable pageable) {
        return interviewRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }
}

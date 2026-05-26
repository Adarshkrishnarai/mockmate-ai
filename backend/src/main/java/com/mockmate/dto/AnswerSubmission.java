package com.mockmate.dto;

public class AnswerSubmission {
    private Long questionId;
    private String userAnswer;

    public AnswerSubmission() {}

    public AnswerSubmission(Long questionId, String userAnswer) {
        this.questionId = questionId;
        this.userAnswer = userAnswer;
    }

    public Long getQuestionId() { return questionId; }
    public void setQuestionId(Long questionId) { this.questionId = questionId; }

    public String getUserAnswer() { return userAnswer; }
    public void setUserAnswer(String userAnswer) { this.userAnswer = userAnswer; }
}

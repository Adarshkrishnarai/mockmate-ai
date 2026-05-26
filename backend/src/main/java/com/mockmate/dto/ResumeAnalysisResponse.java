package com.mockmate.dto;

import java.util.List;

public class ResumeAnalysisResponse {
    private String fileName;
    private int atsScore;
    private List<String> extractedSkills;
    private String suggestions;

    public ResumeAnalysisResponse() {}

    public ResumeAnalysisResponse(String fileName, int atsScore, List<String> extractedSkills, String suggestions) {
        this.fileName = fileName;
        this.atsScore = atsScore;
        this.extractedSkills = extractedSkills;
        this.suggestions = suggestions;
    }

    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }

    public int getAtsScore() { return atsScore; }
    public void setAtsScore(int atsScore) { this.atsScore = atsScore; }

    public List<String> getExtractedSkills() { return extractedSkills; }
    public void setExtractedSkills(List<String> extractedSkills) { this.extractedSkills = extractedSkills; }

    public String getSuggestions() { return suggestions; }
    public void setSuggestions(String suggestions) { this.suggestions = suggestions; }
}

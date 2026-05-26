package com.mockmate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.mockmate.entity.Resume;
import com.mockmate.entity.Subscription;
import com.mockmate.entity.SubscriptionPlan;
import com.mockmate.entity.User;
import com.mockmate.exception.BadRequestException;
import com.mockmate.repository.ResumeRepository;
import com.mockmate.repository.SubscriptionRepository;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ResumeService {

    private static final Logger logger = LoggerFactory.getLogger(ResumeService.class);
    private final Path uploadDir = Paths.get("uploads/resumes");
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private ResumeRepository resumeRepository;

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private AIService aiService;

    public ResumeService() {
        try {
            Files.createDirectories(uploadDir);
        } catch (Exception ex) {
            logger.error("Could not create directories for resume uploads: {}", ex.getMessage());
        }
    }

    @Transactional
    public Resume analyzeResume(User user, MultipartFile file) {
        // Enforce Premium Tier: Resume analysis is premium-only
        Subscription activeSub = subscriptionRepository
                .findFirstByUserIdAndStatusOrderByCreatedAtDesc(user.getId(), "ACTIVE")
                .orElse(null);

        boolean isPremium = activeSub != null && activeSub.getPlan() == SubscriptionPlan.PREMIUM;

        if (!isPremium) {
            throw new BadRequestException("Resume ATS Analysis is a Premium feature. Please upgrade to unlock resume scoring and optimization tips!");
        }

        // Validate File Type (PDF)
        String contentType = file.getContentType();
        if (contentType == null || !contentType.equals("application/pdf")) {
            throw new BadRequestException("Only PDF documents are supported for ATS Resume review");
        }

        try {
            // 1. Extract text from PDF using PDFBox
            String resumeText;
            try (PDDocument document = PDDocument.load(file.getInputStream())) {
                PDFTextStripper stripper = new PDFTextStripper();
                resumeText = stripper.getText(document);
            }

            if (resumeText == null || resumeText.trim().isEmpty()) {
                throw new BadRequestException("Could not extract readable text from PDF. The document may be empty or scanned as an image.");
            }

            // 2. Perform AI review
            String analysisJson = aiService.analyzeResume(resumeText);
            JsonNode rootNode = objectMapper.readTree(analysisJson);

            int atsScore = rootNode.path("atsScore").asInt();
            String suggestions = rootNode.path("suggestions").asText();
            
            JsonNode skillsNode = rootNode.path("extractedSkills");
            List<String> skillsList = new ArrayList<>();
            if (skillsNode.isArray()) {
                for (JsonNode sk : skillsNode) {
                    skillsList.add(sk.asText());
                }
            }
            String commaSeparatedSkills = String.join(", ", skillsList);

            // 3. Store PDF file locally
            String uniqueFileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path targetLocation = uploadDir.resolve(uniqueFileName);
            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);

            // 4. Save entity record
            Resume resume = new Resume(
                    user,
                    file.getOriginalFilename(),
                    targetLocation.toString(),
                    atsScore,
                    commaSeparatedSkills,
                    suggestions
            );

            return resumeRepository.save(resume);

        } catch (BadRequestException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new RuntimeException("An error occurred during resume analysis processing: " + ex.getMessage(), ex);
        }
    }

    public List<Resume> getUserResumes(Long userId) {
        return resumeRepository.findByUserIdOrderByUploadedAtDesc(userId);
    }
}

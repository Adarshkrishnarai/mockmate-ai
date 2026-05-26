package com.mockmate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Service
public class AIService {

    private static final Logger logger = LoggerFactory.getLogger(AIService.class);
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${ai.provider:GEMINI}")
    private String aiProvider;

    @Value("${ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.url}")
    private String geminiUrl;

    @Value("${ai.openai.api-key:}")
    private String openaiApiKey;

    @Value("${ai.openai.url}")
    private String openaiUrl;

    /**
     * Generates interview questions based on category and difficulty.
     */
    public String generateQuestions(String category, String difficulty, int count) {
        String systemPrompt = "You are an expert interviewer. Generate exactly " + count + " interview questions for the category '" + category + "' and difficulty '" + difficulty + "'. "
                + "Return ONLY a valid JSON array of objects. Do not include markdown code block formatting (like ```json). "
                + "Each object must have the fields 'questionText' and 'sampleAnswer'. "
                + "Example format:\n"
                + "[\n"
                + "  {\n"
                + "    \"questionText\": \"Explain the difference between HashMap and ConcurrentHashMap in Java.\",\n"
                + "    \"sampleAnswer\": \"HashMap is unsynchronized and not thread-safe, whereas ConcurrentHashMap is thread-safe and locks only portions of the map.\"\n"
                + "  }\n"
                + "]";

        return callAI(systemPrompt, getMockQuestions(category, difficulty, count));
    }

    /**
     * Evaluates candidate answers and returns feedback.
     */
    public String evaluateAnswers(String category, String difficulty, String questionsAndAnswersJson) {
        String systemPrompt = "You are an expert interviewer evaluating a candidate's mock interview. "
                + "Here are the questions, sample answers, and the user's responses:\n" + questionsAndAnswersJson + "\n\n"
                + "Perform a comprehensive evaluation. Return ONLY a valid JSON object with the following fields: "
                + "'overallScore' (integer 0-100), 'summary' (brief description of overall performance), "
                + "'strengths' (bullet-pointed strengths), 'weaknesses' (bullet-pointed weaknesses), "
                + "and 'questions' (an array of objects containing 'questionId', 'score' (0-100), and 'feedback' for each question). "
                + "Do not include markdown code block formatting. "
                + "Example format:\n"
                + "{\n"
                + "  \"overallScore\": 82,\n"
                + "  \"summary\": \"Good conceptual clarity, but lacks code optimization awareness.\",\n"
                + "  \"strengths\": \"- Solid JVM memory explanation.\\n- Good use-case differentiation.\",\n"
                + "  \"weaknesses\": \"- Missed thread-safety edge cases in concurrent collection.\",\n"
                + "  \"questions\": [\n"
                + "    { \"questionId\": 1, \"score\": 90, \"feedback\": \"Excellent answer detailing partition locking.\" }\n"
                + "  ]\n"
                + "}";

        return callAI(systemPrompt, getMockEvaluation(category, difficulty));
    }

    /**
     * Extracts text from resume and performs ATS review.
     */
    public String analyzeResume(String resumeText) {
        String systemPrompt = "Analyze the following resume text for ATS parsing and career review. "
                + "Resume content:\n" + resumeText + "\n\n"
                + "Return ONLY a valid JSON object with: "
                + "'atsScore' (integer 0-100), 'extractedSkills' (array of strings representing main technical/soft skills), "
                + "and 'suggestions' (markdown text giving points for improvement). "
                + "Do not include markdown code block formatting. "
                + "Example format:\n"
                + "{\n"
                + "  \"atsScore\": 75,\n"
                + "  \"extractedSkills\": [\"Java\", \"React\", \"REST API\"],\n"
                + "  \"suggestions\": \"* Quantify achievements with metrics (e.g., improved load times by 20%)\\n* Add certifications section\"\n"
                + "}";

        return callAI(systemPrompt, getMockResumeAnalysis());
    }

    private String callAI(String prompt, String mockFallback) {
        // If credentials are empty, return fallback
        boolean isGemini = "GEMINI".equalsIgnoreCase(aiProvider);
        String apiKey = isGemini ? geminiApiKey : openaiApiKey;

        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.startsWith("YOUR_")) {
            logger.warn("AI API key is missing. Using pre-configured realistic mock fallback response.");
            return mockFallback;
        }

        try {
            if (isGemini) {
                return callGemini(prompt);
            } else {
                return callOpenAI(prompt);
            }
        } catch (Exception ex) {
            logger.error("AI API call failed: {}. Falling back to mock data.", ex.getMessage());
            return mockFallback;
        }
    }

    private String callGemini(String prompt) throws Exception {
        String url = geminiUrl + "?key=" + geminiApiKey;

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        // Body format: { "contents": [{ "parts": [{ "text": "prompt" }] }] }
        Map<String, Object> textPart = new HashMap<>();
        textPart.put("text", prompt);

        Map<String, Object> partContainer = new HashMap<>();
        partContainer.put("parts", new Object[]{textPart});

        Map<String, Object> body = new HashMap<>();
        body.put("contents", new Object[]{partContainer});

        HttpEntity<String> entity = new HttpEntity<>(objectMapper.writeValueAsString(body), headers);
        ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);

        JsonNode root = objectMapper.readTree(response.getBody());
        String text = root.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
        
        // Strip markdown code blocks if AI outputs them anyway
        return cleanJsonResponse(text);
    }

    private String callOpenAI(String prompt) throws Exception {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + openaiApiKey);

        // Body format: { "model": "gpt-3.5-turbo", "messages": [{"role": "user", "content": "prompt"}] }
        Map<String, Object> message = new HashMap<>();
        message.put("role", "user");
        message.put("content", prompt);

        Map<String, Object> body = new HashMap<>();
        body.put("model", "gpt-3.5-turbo");
        body.put("messages", new Object[]{message});
        body.put("temperature", 0.5);

        HttpEntity<String> entity = new HttpEntity<>(objectMapper.writeValueAsString(body), headers);
        ResponseEntity<String> response = restTemplate.postForEntity(openaiUrl, entity, String.class);

        JsonNode root = objectMapper.readTree(response.getBody());
        String text = root.path("choices").get(0).path("message").path("content").asText();

        return cleanJsonResponse(text);
    }

    private String cleanJsonResponse(String json) {
        String cleaned = json.trim();
        if (cleaned.startsWith("```")) {
            cleaned = cleaned.substring(cleaned.indexOf('\n') + 1);
            if (cleaned.endsWith("```")) {
                cleaned = cleaned.substring(0, cleaned.lastIndexOf("```"));
            }
        }
        return cleaned.trim();
    }

    // --- MOCK FALLBACK DATA GENERATION ---

    private String getMockQuestions(String category, String difficulty, int count) {
        if ("DSA".equalsIgnoreCase(category)) {
            return "[\n"
                    + "  {\n"
                    + "    \"questionText\": \"Explain how a binary search tree works and its time complexity for search operations.\",\n"
                    + "    \"sampleAnswer\": \"A BST is a node-based binary tree data structure where the left subtree contains only nodes with keys lesser than the parent, and the right subtree contains keys greater. Average time complexity is O(log n), but degrades to O(n) in skewed cases.\"\n"
                    + "  },\n"
                    + "  {\n"
                    + "    \"questionText\": \"What is the difference between BFS (Breadth-First Search) and DFS (Depth-First Search) graph traversals?\",\n"
                    + "    \"sampleAnswer\": \"BFS uses a queue data structure to traverse level by level, making it ideal for shortest path in unweighted graphs. DFS uses a stack (or recursion) to traverse as deep as possible before backtracking.\"\n"
                    + "  }\n"
                    + "]";
        } else if ("SYSTEM_DESIGN".equalsIgnoreCase(category)) {
            return "[\n"
                    + "  {\n"
                    + "    \"questionText\": \"Explain the concept of Horizontal vs. Vertical Scaling, and when to use which.\",\n"
                    + "    \"sampleAnswer\": \"Vertical scaling involves adding more power (CPU, RAM) to an existing server, which is simple but has a physical limit. Horizontal scaling involves adding more servers to the resource pool, requiring a load balancer, and offers high availability.\"\n"
                    + "  },\n"
                    + "  {\n"
                    + "    \"questionText\": \"What is a Content Delivery Network (CDN) and how does it optimize media loading?\",\n"
                    + "    \"sampleAnswer\": \"A CDN is a geographically distributed group of servers that caches content close to end-users. It reduces latency by serving static assets from the nearest edge location rather than the origin server.\"\n"
                    + "  }\n"
                    + "]";
        } else if ("HR".equalsIgnoreCase(category)) {
            return "[\n"
                    + "  {\n"
                    + "    \"questionText\": \"Describe a time when you had a conflict with a teammate and how you resolved it.\",\n"
                    + "    \"sampleAnswer\": \"A good resolution focuses on communication, active listening to find a mutual compromise, aligning on business goals, and maintaining professional respect without making conflicts personal.\"\n"
                    + "  },\n"
                    + "  {\n"
                    + "    \"questionText\": \"Why do you want to join our organization?\",\n"
                    + "    \"sampleAnswer\": \"State alignment with company values, growth opportunities, interest in the technical domain they build products in, and how your skills can add direct value to their current roadmap.\"\n"
                    + "  }\n"
                    + "]";
        } else if ("ML".equalsIgnoreCase(category) || "Machine Learning".equalsIgnoreCase(category)) {
            return "[\n"
                    + "  {\n"
                    + "    \"questionText\": \"What is the difference between Supervised and Unsupervised Learning?\",\n"
                    + "    \"sampleAnswer\": \"Supervised learning models are trained using labeled training datasets (inputs with known outputs like classification or regression). Unsupervised learning models work on unlabeled datasets to discover underlying patterns or clusters.\"\n"
                    + "  },\n"
                    + "  {\n"
                    + "    \"questionText\": \"Explain the concept of overfitting and how you can prevent it.\",\n"
                    + "    \"sampleAnswer\": \"Overfitting occurs when a model learns the noise in training data too well, resulting in poor generalization on unseen test data. Prevention includes cross-validation, regularization (L1/L2), pruning decision trees, or collecting more data.\"\n"
                    + "  }\n"
                    + "]";
        } else {
            // Default to Java questions
            return "[\n"
                    + "  {\n"
                    + "    \"questionText\": \"What is the difference between abstract classes and interfaces in Java 8 and beyond?\",\n"
                    + "    \"sampleAnswer\": \"Abstract classes can hold state (instance variables) and support single inheritance. Interfaces cannot hold state, support multiple inheritance, and can include default and static methods since Java 8.\"\n"
                    + "  },\n"
                    + "  {\n"
                    + "    \"questionText\": \"Explain the Java garbage collection process and what trigger points prompt cleanup.\",\n"
                    + "    \"sampleAnswer\": \"Garbage collection identifies and deletes unreferenced objects in heap memory. It divides memory into Young Generation (Eden, survivor) and Old Generation. It is triggered automatically when the Eden space becomes full.\"\n"
                    + "  }\n"
                    + "]";
        }
    }

    private String getMockEvaluation(String category, String difficulty) {
        return "{\n"
                + "  \"overallScore\": 85,\n"
                + "  \"summary\": \"You demonstrate solid fundamental expertise. Your responses capture the core structural points, though you could include more specific optimization metrics.\",\n"
                + "  \"strengths\": \"* Solid grasp of core concepts\\n* Clear terminology use\\n* Logical structural flow\",\n"
                + "  \"weaknesses\": \"* Lacks mention of real-world scale thresholds\\n* Could explain edge case recovery steps\",\n"
                + "  \"questions\": [\n"
                + "    { \"questionId\": 1, \"score\": 90, \"feedback\": \"Excellent explanation covering structural design details and timing trade-offs.\" },\n"
                + "    { \"questionId\": 2, \"score\": 80, \"feedback\": \"Good answer, but could expand further on memory and thread constraints under peak load.\" }\n"
                + "  ]\n"
                + "}";
    }

    private String getMockResumeAnalysis() {
        return "{\n"
                + "  \"atsScore\": 80,\n"
                + "  \"extractedSkills\": [\"Java\", \"Spring Boot\", \"MySQL\", \"REST APIs\", \"Hibernate\", \"Git\"],\n"
                + "  \"suggestions\": \"* **Quantify your bullet points**: E.g., 'Improved database query response by 35% using index optimizations.'\\n* **Tailor keywords**: Include terms like 'JWT Security' or 'Microservices architecture' to align with premium backend roles.\\n* **Formatting**: Keep standard headers and simple columns so ATS engines parse sections accurately.\"\n"
                + "}";
    }
}

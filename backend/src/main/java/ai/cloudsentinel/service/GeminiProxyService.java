package ai.cloudsentinel.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Secure server-side Gemini API proxy.
 * GEMINI_API_KEY is injected purely via environment variable and NEVER exposed to browsers.
 */
@Service
public class GeminiProxyService {

    @Value("${cloudsentinel.gemini.api-key:}")
    private String apiKey;

    @Value("${cloudsentinel.gemini.model:gemini-2.5-flash}")
    private String model;

    private final RestClient restClient = RestClient.create();

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    @SuppressWarnings("unchecked")
    public Map<String, Object> chat(String prompt) {
        if (!isConfigured()) {
            return Map.of(
                "reply", "Live Gemini API is not configured on the backend. Set GEMINI_API_KEY in your server environment to enable live reasoning.",
                "provider", "Backend Demo Fallback",
                "confidence", 90,
                "tags", List.of("Config Required", "Server Proxy")
            );
        }

        String systemPrefix = """
            You are SENTINEL AI, an enterprise cloud security architect assistant inside CloudSentinel AI.
            Provide concise, actionable, least-privilege security and FinOps guidance.
            Never recommend destructive cloud operations without explicit human authorization.
            """;

        Map<String, Object> body = Map.of(
            "contents", List.of(Map.of(
                "parts", List.of(Map.of("text", systemPrefix + "\n\nUser Question: " + prompt))
            ))
        );

        String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
        Map<String, Object> response = restClient.post()
            .uri(url)
            .header("x-goog-api-key", apiKey)
            .contentType(MediaType.APPLICATION_JSON)
            .body(body)
            .retrieve()
            .body(Map.class);

        String text = "No response generated.";
        if (response != null && response.get("candidates") instanceof List<?> cands && !cands.isEmpty()) {
            Object first = cands.get(0);
            if (first instanceof Map<?, ?> cand && cand.get("content") instanceof Map<?, ?> content
                && content.get("parts") instanceof List<?> parts && !parts.isEmpty()
                && parts.get(0) instanceof Map<?, ?> part && part.get("text") != null) {
                text = part.get("text").toString();
            }
        }

        return Map.of(
            "reply", text,
            "provider", "Gemini API (Backend Proxy)",
            "confidence", 95,
            "tags", List.of("Gemini", "Server-Side Proxy")
        );
    }
}

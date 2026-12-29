package ai.cloudsentinel.controller;

import ai.cloudsentinel.service.AwsTelemetryService;
import ai.cloudsentinel.service.GeminiProxyService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestClient;

import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class ApiController {

    private final GeminiProxyService geminiProxyService;
    private final AwsTelemetryService awsTelemetryService;
    private final RestClient restClient = RestClient.create();

    @Value("${cloudsentinel.ai-service-url:http://localhost:8001}")
    private String aiServiceUrl;

    @Value("${cloudsentinel.demo-mode:true}")
    private boolean demoMode;

    public ApiController(GeminiProxyService geminiProxyService, AwsTelemetryService awsTelemetryService) {
        this.geminiProxyService = geminiProxyService;
        this.awsTelemetryService = awsTelemetryService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        boolean aiUp = false;
        try {
            restClient.get().uri(aiServiceUrl + "/health").retrieve().toBodilessEntity();
            aiUp = true;
        } catch (Exception ignored) {
            aiUp = false;
        }

        return Map.of(
            "status", "ok",
            "service", "cloudsentinel-backend",
            "demoMode", demoMode,
            "aiEngineUp", aiUp,
            "geminiConfigured", geminiProxyService.isConfigured(),
            "aws", awsTelemetryService.getIntegrationStatus()
        );
    }

    @GetMapping("/overview")
    public Map<String, Object> overview() {
        return Map.of(
            "securityScore", 84,
            "activeThreats", 7,
            "criticalVulnerabilities", 4,
            "infrastructureHealthPct", 96.4,
            "monthlySpendUsd", 42860,
            "potentialSavingsUsd", 9420,
            "dataSource", demoMode ? "DEMO_DATA" : "AWS_LIVE"
        );
    }

    public record ChatRequest(String prompt) {}

    @PostMapping("/assistant/chat")
    public Map<String, Object> chat(@RequestBody ChatRequest req) {
        if (req == null || req.prompt() == null || req.prompt().isBlank()) {
            return Map.of("reply", "Please enter a cloud security question.", "provider", "validation");
        }
        return geminiProxyService.chat(req.prompt());
    }
}

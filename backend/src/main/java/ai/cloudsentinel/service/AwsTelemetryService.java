package ai.cloudsentinel.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * Read-only AWS Telemetry integration boundary for:
 * - AWS CloudWatch (metrics)
 * - AWS Config (compliance & drift)
 * - AWS Security Hub (unified findings)
 *
 * Least-privilege invariant: Never executes destructive or mutating AWS API calls.
 */
@Service
public class AwsTelemetryService {

    @Value("${cloudsentinel.demo-mode:true}")
    private boolean demoMode;

    @Value("${cloudsentinel.aws.region:us-east-1}")
    private String awsRegion;

    public Map<String, Object> getIntegrationStatus() {
        return Map.of(
            "demoMode", demoMode,
            "region", awsRegion,
            "readOnlyEnforced", true,
            "services", Map.of(
                "cloudWatch", demoMode ? "SIMULATED_DEMO" : "READY_IAM_ROLE",
                "awsConfig", demoMode ? "SIMULATED_DEMO" : "READY_IAM_ROLE",
                "securityHub", demoMode ? "SIMULATED_DEMO" : "READY_IAM_ROLE"
            )
        );
    }
}

package com.expensetracker.controller;

import java.time.Instant;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

  @GetMapping("/health")
  public ResponseEntity<Map<String, Object>> healthCheck() {
    return ResponseEntity.ok(
        Map.of(
            "status", "UP",
            "timestamp", Instant.now().toString(),
            "service", "expense-tracker-backend",
            "version", "1.0.0"));
  }
}
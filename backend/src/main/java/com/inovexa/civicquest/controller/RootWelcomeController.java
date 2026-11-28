package com.inovexa.civicquest.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class RootWelcomeController {

    @GetMapping("/")
    public ResponseEntity<Map<String, Object>> rootWelcome() {
        return ResponseEntity.ok(Map.of(
                "platform", "CivicQuest Backend REST API",
                "team", "INOVEXA",
                "status", "ACTIVE & HEALTHY",
                "database", "PostgreSQL 16 + PostGIS Spatial Engine",
                "version", "2.0.0",
                "endpoints", Map.of(
                        "health", "/api/actuator/health",
                        "auth", "/api/auth/**",
                        "citizen", "/api/user/**",
                        "ngo", "/api/ngo/**",
                        "municipal", "/api/municipal/**"
                )
        ));
    }
}

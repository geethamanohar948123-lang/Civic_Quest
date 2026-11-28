package com.inovexa.civicquest;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class CivicQuestApplication {
    public static void main(String[] args) {
        SpringApplication.run(CivicQuestApplication.class, args);
    }
}

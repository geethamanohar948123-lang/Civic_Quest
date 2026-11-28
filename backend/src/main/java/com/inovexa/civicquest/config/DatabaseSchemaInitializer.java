package com.inovexa.civicquest.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;
import org.springframework.stereotype.Component;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

@Component
@Order(1)
@RequiredArgsConstructor
@Slf4j
public class DatabaseSchemaInitializer implements ApplicationRunner {

    private final DataSource dataSource;

    @Override
    public void run(ApplicationArguments args) {
        log.info("Checking database schema initialization...");
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement()) {

            // 1. Enable PostGIS extension
            try {
                stmt.execute("CREATE EXTENSION IF NOT EXISTS postgis;");
                stmt.execute("CREATE EXTENSION IF NOT EXISTS \"uuid-ossp\";");
                log.info("PostGIS and UUID extensions verified.");
            } catch (Exception e) {
                log.warn("Extension creation notice: {}", e.getMessage());
            }

            // 2. Check if civic_complaints table exists
            boolean tableExists = false;
            try (ResultSet rs = stmt.executeQuery(
                    "SELECT 1 FROM information_schema.tables WHERE table_name = 'civic_complaints'")) {
                if (rs.next()) {
                    tableExists = true;
                }
            }

            if (!tableExists) {
                log.info("Table 'civic_complaints' not found. Executing V1 PostGIS schema migration...");
                ResourceDatabasePopulator populator = new ResourceDatabasePopulator();
                populator.setContinueOnError(true);
                populator.setIgnoreFailedDrops(true);
                populator.addScript(new ClassPathResource("db/migration/V1__init_postgis_schema.sql"));
                populator.execute(dataSource);
                log.info("Database schema initialized successfully with pre-seeded test accounts.");
            } else {
                log.info("Database schema is already initialized.");
            }

        } catch (Exception e) {
            log.warn("Schema initialization encountered notice (non-fatal): {}", e.getMessage());
        }
    }
}

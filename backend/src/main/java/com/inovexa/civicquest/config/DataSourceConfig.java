package com.inovexa.civicquest.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import javax.sql.DataSource;
import java.net.URI;

@Configuration
@Slf4j
public class DataSourceConfig {

    @Value("${DATABASE_URL:#{null}}")
    private String databaseUrl;

    @Value("${SPRING_DATASOURCE_URL:#{null}}")
    private String springDatasourceUrl;

    @Value("${spring.datasource.username:postgres}")
    private String defaultUsername;

    @Value("${spring.datasource.password:postgrespassword}")
    private String defaultPassword;

    @Value("${spring.datasource.url:jdbc:postgresql://localhost:5432/civicquest_db}")
    private String fallbackUrl;

    @Bean
    @Primary
    public DataSource dataSource() {
        HikariConfig config = new HikariConfig();
        config.setDriverClassName("org.postgresql.Driver");

        String effectiveUrl = databaseUrl != null && !databaseUrl.isBlank() ? databaseUrl : springDatasourceUrl;

        if (effectiveUrl != null && (effectiveUrl.startsWith("postgres://") || effectiveUrl.startsWith("postgresql://"))) {
            try {
                log.info("Parsing standard Postgres URL for Render/Heroku compatibility: {}", effectiveUrl.split("@")[1]);
                URI uri = URI.create(effectiveUrl);
                String host = uri.getHost();
                int port = uri.getPort() == -1 ? 5432 : uri.getPort();
                String path = uri.getPath(); // includes leading slash

                String jdbcUrl = "jdbc:postgresql://" + host + ":" + port + path;
                config.setJdbcUrl(jdbcUrl);

                if (uri.getUserInfo() != null) {
                    String[] credentials = uri.getUserInfo().split(":");
                    config.setUsername(credentials[0]);
                    if (credentials.length > 1) {
                        config.setPassword(credentials[1]);
                    }
                }
                log.info("Successfully configured HikariDataSource with JDBC URL: {}", jdbcUrl);
                return new HikariDataSource(config);
            } catch (Exception e) {
                log.warn("Failed to parse DATABASE_URL URI, falling back to direct configuration: {}", e.getMessage());
            }
        }

        // Standard JDBC URL handling
        String jdbc = springDatasourceUrl != null && !springDatasourceUrl.isBlank() ? springDatasourceUrl : fallbackUrl;
        if (!jdbc.startsWith("jdbc:")) {
            if (jdbc.startsWith("postgresql://")) {
                jdbc = "jdbc:" + jdbc;
            } else if (jdbc.startsWith("dpg-")) {
                jdbc = "jdbc:postgresql://" + jdbc;
            }
        }

        config.setJdbcUrl(jdbc);
        config.setUsername(defaultUsername);
        config.setPassword(defaultPassword);

        log.info("Configured DataSource with JDBC URL: {}", jdbc);
        return new HikariDataSource(config);
    }
}

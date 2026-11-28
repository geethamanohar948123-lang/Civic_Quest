package com.inovexa.civicquest.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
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

        // Set Render free tier optimizations
        config.setMaximumPoolSize(5);
        config.setMinimumIdle(1);
        config.setConnectionTimeout(30000);
        // Do not crash Spring startup if DB connection is initializing
        config.setInitializationFailTimeout(-1);

        String effectiveUrl = (databaseUrl != null && !databaseUrl.isBlank())
                ? databaseUrl.trim()
                : (springDatasourceUrl != null && !springDatasourceUrl.isBlank())
                ? springDatasourceUrl.trim()
                : fallbackUrl.trim();

        log.info("Processing database connection input: {}", effectiveUrl);

        // Case 1: Standard URI format (postgres://user:pass@host:port/dbname)
        if (effectiveUrl.startsWith("postgres://") || effectiveUrl.startsWith("postgresql://")) {
            try {
                URI uri = URI.create(effectiveUrl);
                String host = uri.getHost();
                int port = uri.getPort() == -1 ? 5432 : uri.getPort();
                String path = uri.getPath();

                String jdbcUrl = "jdbc:postgresql://" + host + ":" + port + path;
                config.setJdbcUrl(jdbcUrl);

                if (uri.getUserInfo() != null) {
                    String[] credentials = uri.getUserInfo().split(":");
                    config.setUsername(credentials[0]);
                    if (credentials.length > 1) {
                        config.setPassword(credentials[1]);
                    }
                }
                log.info("Configured from URI into valid JDBC URL: {}", jdbcUrl);
                return new HikariDataSource(config);
            } catch (Exception e) {
                log.warn("URI parsing failed ({}), proceeding to sanitize raw URL", e.getMessage());
            }
        }

        // Case 2: Sanitize any variation of JDBC / Render strings
        // E.g. "jdbc:dpg-xxx/db", "dpg-xxx/db", "postgresql://dpg-xxx:5432/db"
        String sanitized = effectiveUrl;

        // Strip wrong prefixes
        if (sanitized.startsWith("jdbc:dpg-")) {
            sanitized = "jdbc:postgresql://" + sanitized.substring("jdbc:".length());
        } else if (sanitized.startsWith("dpg-")) {
            sanitized = "jdbc:postgresql://" + sanitized;
        } else if (sanitized.startsWith("postgresql://")) {
            sanitized = "jdbc:" + sanitized;
        } else if (!sanitized.startsWith("jdbc:postgresql://")) {
            sanitized = "jdbc:postgresql://" + (sanitized.startsWith("jdbc:") ? sanitized.substring(5) : sanitized);
        }

        // Ensure port :5432 is present if user only provided host/db (e.g., dpg-xxx/dbname -> dpg-xxx:5432/dbname)
        if (sanitized.contains("dpg-") && !sanitized.contains(":5432")) {
            int prefixIdx = sanitized.indexOf("dpg-");
            int nextSlash = sanitized.indexOf("/", prefixIdx);
            if (nextSlash != -1) {
                sanitized = sanitized.substring(0, nextSlash) + ":5432" + sanitized.substring(nextSlash);
            }
        }

        config.setJdbcUrl(sanitized);
        config.setUsername(defaultUsername);
        config.setPassword(defaultPassword);

        log.info("Sanitized JDBC URL: {}", sanitized);
        return new HikariDataSource(config);
    }
}

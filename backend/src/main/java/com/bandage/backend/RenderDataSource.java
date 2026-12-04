package com.bandage.backend;

import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;

import com.zaxxer.hikari.HikariDataSource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;

@Configuration(proxyBeanMethods = false)
@Profile("render")
public class RenderDataSource {

    @Bean
    @ConfigurationProperties("spring.datasource.hikari")
    HikariDataSource dataSource(@Value("${BANDAGE_DB_CONNECTION}") URI connection) {
        String authority = connection.getRawUserInfo();
        if (!"postgresql".equals(connection.getScheme()) || connection.getHost() == null
                || authority == null || !authority.contains(":")) {
            throw new IllegalArgumentException("BANDAGE_DB_CONNECTION must be a PostgreSQL connection URL");
        }
        String[] credentials = authority.split(":", 2);
        var dataSource = new HikariDataSource();
        dataSource.setJdbcUrl("jdbc:postgresql://" + connection.getHost()
                + (connection.getPort() < 0 ? "" : ":" + connection.getPort())
                + connection.getRawPath()
                + (connection.getRawQuery() == null ? "" : "?" + connection.getRawQuery()));
        dataSource.setUsername(decode(credentials[0]));
        dataSource.setPassword(decode(credentials[1]));
        return dataSource;
    }

    private static String decode(String value) {
        return URLDecoder.decode(value.replace("+", "%2B"), StandardCharsets.UTF_8);
    }
}

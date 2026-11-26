package com.example.ecommercebackend.controller;

import java.sql.SQLException;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/health")
public class HealthController {

	private final DataSource dataSource;

	public HealthController(DataSource dataSource) {
		this.dataSource = dataSource;
	}

	@GetMapping
	public ResponseEntity<Map<String, String>> health() {
		try (var connection = dataSource.getConnection()) {
			return ResponseEntity.ok(Map.of("application", "UP", "database", connection.isValid(2) ? "UP" : "DOWN"));
		} catch (SQLException exception) {
			return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
					.body(Map.of("application", "UP", "database", "DOWN", "message", "Database connection failed"));
		}
	}
}

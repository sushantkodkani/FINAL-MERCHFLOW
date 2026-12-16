package com.example.ecommercebackend.controller;

import com.example.ecommercebackend.dto.DashboardAnalyticsResponse;
import com.example.ecommercebackend.service.DashboardAnalyticsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class DashboardAnalyticsController {

	private final DashboardAnalyticsService analytics;

	public DashboardAnalyticsController(DashboardAnalyticsService analytics) {
		this.analytics = analytics;
	}

	@GetMapping("/dashboard")
	public DashboardAnalyticsResponse getDashboard(@RequestParam(defaultValue = "6") int months) {
		return analytics.getDashboard(months);
	}
}

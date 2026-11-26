package com.example.ecommercebackend.config;

import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;

@Configuration
@OpenAPIDefinition(info = @Info(
		title = "E-Commerce Product Catalogue and Order Administration API",
		version = "1.0",
		description = "Administrative APIs for product catalogue, customers, and sales orders"))
public class OpenApiConfig {
}

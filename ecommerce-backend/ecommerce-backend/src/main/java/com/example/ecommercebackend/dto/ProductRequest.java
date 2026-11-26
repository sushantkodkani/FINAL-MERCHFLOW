package com.example.ecommercebackend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
		@NotBlank @Size(max = 50) String sku,
		@NotBlank @Size(max = 150) String productName,
		@NotNull @Positive Long categoryId,
		@NotNull @DecimalMin(value = "0.01") BigDecimal unitPrice,
		@PositiveOrZero int stockQuantity,
		@Size(max = 1000) String description,
		@Size(max = 500) String imageUrl,
		Boolean active) {
}

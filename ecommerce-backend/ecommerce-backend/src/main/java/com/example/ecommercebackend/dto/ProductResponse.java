package com.example.ecommercebackend.dto;

import java.math.BigDecimal;

public record ProductResponse(
		Long productId,
		String sku,
		String productName,
		Long categoryId,
		String categoryName,
		BigDecimal unitPrice,
		int stockQuantity,
		String description,
		String imageUrl,
		boolean active) {
}

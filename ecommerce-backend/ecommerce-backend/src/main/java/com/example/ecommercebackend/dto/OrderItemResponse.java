package com.example.ecommercebackend.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
		Long orderItemId,
		Long orderId,
		Long productId,
		String productName,
		String sku,
		String imageUrl,
		int quantity,
		BigDecimal unitPrice,
		BigDecimal lineTotal) {
}

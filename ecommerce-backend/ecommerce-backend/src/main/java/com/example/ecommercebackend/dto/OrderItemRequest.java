package com.example.ecommercebackend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public record OrderItemRequest(
		@NotNull @Positive Long orderId,
		@NotNull @Positive Long productId,
		@Positive int quantity) {
}

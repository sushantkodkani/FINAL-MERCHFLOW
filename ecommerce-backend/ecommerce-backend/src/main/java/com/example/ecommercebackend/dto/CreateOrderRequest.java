package com.example.ecommercebackend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.util.List;

public record CreateOrderRequest(
		@NotNull @Positive Long customerId,
		@NotEmpty List<@Valid CreateOrderLineRequest> items) {

	public record CreateOrderLineRequest(@NotNull @Positive Long productId, @Positive int quantity) {
	}
}

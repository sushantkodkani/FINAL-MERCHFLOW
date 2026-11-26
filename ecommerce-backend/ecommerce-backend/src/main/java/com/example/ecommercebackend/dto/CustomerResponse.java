package com.example.ecommercebackend.dto;

public record CustomerResponse(
		Long customerId,
		String customerCode,
		String fullName,
		String email,
		String phone,
		String billingAddress,
		String shippingAddress) {
}

package com.example.ecommercebackend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CustomerRequest(
		@NotBlank @Size(max = 50) String customerCode,
		@NotBlank @Size(max = 150) String fullName,
		@NotBlank @Email @Size(max = 254) String email,
		@NotBlank @Pattern(regexp = "^[+()\\d .-]{7,30}$") String phone,
		@NotBlank @Size(max = 500) String billingAddress,
		@NotBlank @Size(max = 500) String shippingAddress) {
}

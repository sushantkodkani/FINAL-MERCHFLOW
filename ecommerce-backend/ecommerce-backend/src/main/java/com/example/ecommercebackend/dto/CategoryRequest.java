package com.example.ecommercebackend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
		@NotBlank @Size(max = 100) String categoryName,
		@Size(max = 500) String description,
		Boolean active) {
}

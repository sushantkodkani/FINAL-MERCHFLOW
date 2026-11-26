package com.example.ecommercebackend.dto;

public record CategoryResponse(Long categoryId, String categoryName, String description, boolean active) {
}

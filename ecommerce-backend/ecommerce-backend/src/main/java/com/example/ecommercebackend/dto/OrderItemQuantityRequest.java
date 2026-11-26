package com.example.ecommercebackend.dto;

import jakarta.validation.constraints.Positive;

public record OrderItemQuantityRequest(@Positive int quantity) {
}

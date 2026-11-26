package com.example.ecommercebackend.dto;

import com.example.ecommercebackend.entity.OrderStatus;
import jakarta.validation.constraints.NotNull;

public record OrderStatusRequest(@NotNull OrderStatus orderStatus) {
}

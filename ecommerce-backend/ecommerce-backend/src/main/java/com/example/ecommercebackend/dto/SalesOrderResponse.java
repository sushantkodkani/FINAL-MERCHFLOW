package com.example.ecommercebackend.dto;

import com.example.ecommercebackend.entity.OrderStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record SalesOrderResponse(
		Long orderId,
		String orderNumber,
		Long customerId,
		CustomerSummary customer,
		LocalDateTime orderDate,
		OrderStatus orderStatus,
		BigDecimal subtotal,
		BigDecimal taxAmount,
		BigDecimal grandTotal,
		List<OrderItemResponse> items) {

	public record CustomerSummary(Long customerId, String fullName, String customerCode) {
	}
}

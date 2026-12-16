package com.example.ecommercebackend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record DashboardAnalyticsResponse(
		Summary summary,
		List<MonthlyMetric> monthly,
		List<CategorySales> categorySales,
		List<OrderStatusCount> orderStatuses,
		List<TopProduct> topProducts,
		List<RecentOrder> recentOrders,
		InventorySummary inventory,
		List<CategoryInventory> categoryInventory) {

	public record Summary(
			BigDecimal revenue,
			BigDecimal subtotal,
			BigDecimal taxAmount,
			long confirmedOrders,
			long fulfilledOrders,
			long pendingOrders,
			long totalOrders,
			long totalCustomers,
			long customersWithOrders,
			long repeatCustomers,
			BigDecimal currentMonthRevenue,
			BigDecimal previousMonthRevenue,
			boolean previousMonthComparisonAvailable) {
	}

	public record MonthlyMetric(
			String period,
			String label,
			BigDecimal revenue,
			long orderCount,
			long fulfilledOrders,
			long activeCustomers,
			long newCustomers) {
	}

	public record CategorySales(
			long categoryId,
			String categoryName,
			long unitsSold,
			BigDecimal revenue) {
	}

	public record OrderStatusCount(String status, long orderCount) {
	}

	public record TopProduct(
			long productId,
			String sku,
			String productName,
			String imageUrl,
			long categoryId,
			String categoryName,
			BigDecimal unitPrice,
			int stockQuantity,
			long unitsSold,
			BigDecimal revenue) {
	}

	public record RecentOrder(
			long orderId,
			String orderNumber,
			long customerId,
			String customerName,
			LocalDateTime orderDate,
			BigDecimal grandTotal,
			String orderStatus) {
	}

	public record InventorySummary(
			long activeProductCount,
			long outOfStockCount,
			long lowStockCount,
			long healthyStockCount,
			BigDecimal inventoryValue) {
	}

	public record CategoryInventory(
			long categoryId,
			String categoryName,
			long productCount,
			long unitsInStock,
			BigDecimal inventoryValue) {
	}
}

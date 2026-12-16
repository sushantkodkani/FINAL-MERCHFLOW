package com.example.ecommercebackend.service;

import com.example.ecommercebackend.dto.DashboardAnalyticsResponse;
import com.example.ecommercebackend.entity.OrderStatus;
import com.example.ecommercebackend.exception.BadRequestException;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.CategorySalesRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.CategoryInventoryRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.InventoryRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.MonthlyRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.OrderStatusRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.RegistrationRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.SummaryRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.TopProductRow;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DashboardAnalyticsService {

	private static final BigDecimal ZERO = BigDecimal.ZERO.setScale(2);
	private static final DateTimeFormatter MONTH_LABEL = DateTimeFormatter.ofPattern("MMM", Locale.ENGLISH);
	private static final DateTimeFormatter YEAR_MONTH_LABEL = DateTimeFormatter.ofPattern("MMM yy", Locale.ENGLISH);

	private final DashboardAnalyticsRepository analytics;

	public DashboardAnalyticsService(DashboardAnalyticsRepository analytics) {
		this.analytics = analytics;
	}

	public DashboardAnalyticsResponse getDashboard(int monthCount) {
		if (monthCount != 6 && monthCount != 12) {
			throw new BadRequestException("Dashboard period must be 6 or 12 months");
		}

		YearMonth currentMonth = YearMonth.now();
		YearMonth firstMonth = currentMonth.minusMonths(monthCount - 1L);
		LocalDateTime fromDate = firstMonth.atDay(1).atStartOfDay();
		LocalDateTime untilDate = currentMonth.plusMonths(1).atDay(1).atStartOfDay();

		List<MonthlyRow> monthlyRows = analytics.findMonthlyMetrics(fromDate, untilDate);
		Map<YearMonth, MonthlyRow> monthlyByPeriod = new HashMap<>();
		for (MonthlyRow row : monthlyRows) {
			monthlyByPeriod.put(YearMonth.of(row.getYear(), row.getMonth()), row);
		}

		Map<YearMonth, Long> registrationsByPeriod = new HashMap<>();
		for (RegistrationRow row : analytics.findMonthlyRegistrations(fromDate, untilDate)) {
			registrationsByPeriod.put(YearMonth.of(row.getYear(), row.getMonth()), safeLong(row.getCustomerCount()));
		}

		List<DashboardAnalyticsResponse.MonthlyMetric> monthly = new ArrayList<>(monthCount);
		for (int index = 0; index < monthCount; index++) {
			YearMonth period = firstMonth.plusMonths(index);
			MonthlyRow row = monthlyByPeriod.get(period);
			monthly.add(new DashboardAnalyticsResponse.MonthlyMetric(
					period.toString(),
					period.format(monthCount == 12 ? YEAR_MONTH_LABEL : MONTH_LABEL),
					row == null ? ZERO : safeMoney(row.getRevenue()),
					row == null ? 0 : safeLong(row.getOrderCount()),
					row == null ? 0 : safeLong(row.getFulfilledOrders()),
					row == null ? 0 : safeLong(row.getActiveCustomers()),
					registrationsByPeriod.getOrDefault(period, 0L)));
		}

		SummaryRow allTime = analytics.findAllTimeSummary();
		MonthlyRow previousMonth = monthlyByPeriod.get(currentMonth.minusMonths(1));
		MonthlyRow current = monthlyByPeriod.get(currentMonth);

		return new DashboardAnalyticsResponse(
				new DashboardAnalyticsResponse.Summary(
						safeMoney(allTime.getRevenue()),
						safeMoney(allTime.getSubtotal()),
						safeMoney(allTime.getTaxAmount()),
						safeLong(allTime.getConfirmedOrders()),
						safeLong(allTime.getFulfilledOrders()),
						safeLong(allTime.getPendingOrders()),
						safeLong(allTime.getTotalOrders()),
						safeLong(allTime.getTotalCustomers()),
						safeLong(allTime.getCustomersWithOrders()),
						safeLong(allTime.getRepeatCustomers()),
						current == null ? ZERO : safeMoney(current.getRevenue()),
						previousMonth == null ? ZERO : safeMoney(previousMonth.getRevenue()),
						previousMonth != null && safeMoney(previousMonth.getRevenue()).signum() > 0),
				monthly,
				analytics.findCategorySales(fromDate, untilDate).stream()
						.map(DashboardAnalyticsService::toCategorySales)
						.toList(),
				orderStatuses(fromDate, untilDate),
				analytics.findTopProducts(fromDate, untilDate).stream()
						.map(DashboardAnalyticsService::toTopProduct)
						.toList(),
				analytics.findRecentOrders().stream()
						.map(DashboardAnalyticsService::toRecentOrder)
						.toList(),
				toInventorySummary(analytics.findInventorySummary()),
				analytics.findCategoryInventory().stream()
						.map(DashboardAnalyticsService::toCategoryInventory)
						.toList());
	}

	private List<DashboardAnalyticsResponse.OrderStatusCount> orderStatuses(
			LocalDateTime fromDate,
			LocalDateTime untilDate) {
		Map<String, Long> counts = new HashMap<>();
		for (OrderStatusRow row : analytics.findOrderStatuses(fromDate, untilDate)) {
			counts.put(row.getStatus(), safeLong(row.getOrderCount()));
		}
		Map<OrderStatus, Long> orderedCounts = new EnumMap<>(OrderStatus.class);
		for (OrderStatus status : OrderStatus.values()) {
			orderedCounts.put(status, counts.getOrDefault(status.name(), 0L));
		}
		return orderedCounts.entrySet().stream()
				.map(entry -> new DashboardAnalyticsResponse.OrderStatusCount(entry.getKey().name(), entry.getValue()))
				.toList();
	}

	private static DashboardAnalyticsResponse.CategorySales toCategorySales(CategorySalesRow row) {
		return new DashboardAnalyticsResponse.CategorySales(
				row.getCategoryId(),
				row.getCategoryName(),
				safeLong(row.getUnitsSold()),
				safeMoney(row.getRevenue()));
	}

	private static DashboardAnalyticsResponse.TopProduct toTopProduct(TopProductRow row) {
		return new DashboardAnalyticsResponse.TopProduct(
				row.getProductId(),
				row.getSku(),
				row.getProductName(),
				row.getImageUrl(),
				row.getCategoryId(),
				row.getCategoryName(),
				safeMoney(row.getUnitPrice()),
				row.getStockQuantity(),
				safeLong(row.getUnitsSold()),
				safeMoney(row.getRevenue()));
	}

	private static DashboardAnalyticsResponse.RecentOrder toRecentOrder(
			DashboardAnalyticsRepository.RecentOrderRow row) {
		return new DashboardAnalyticsResponse.RecentOrder(
				row.getOrderId(),
				row.getOrderNumber(),
				row.getCustomerId(),
				row.getCustomerName(),
				row.getOrderDate(),
				safeMoney(row.getGrandTotal()),
				row.getStatus());
	}

	private static DashboardAnalyticsResponse.InventorySummary toInventorySummary(InventoryRow row) {
		return new DashboardAnalyticsResponse.InventorySummary(
				safeLong(row.getActiveProductCount()),
				safeLong(row.getOutOfStockCount()),
				safeLong(row.getLowStockCount()),
				safeLong(row.getHealthyStockCount()),
				safeMoney(row.getInventoryValue()));
	}

	private static DashboardAnalyticsResponse.CategoryInventory toCategoryInventory(CategoryInventoryRow row) {
		return new DashboardAnalyticsResponse.CategoryInventory(
				row.getCategoryId(),
				row.getCategoryName(),
				safeLong(row.getProductCount()),
				safeLong(row.getUnitsInStock()),
				safeMoney(row.getInventoryValue()));
	}

	private static BigDecimal safeMoney(BigDecimal value) {
		return value == null ? ZERO : value;
	}

	private static long safeLong(Long value) {
		return value == null ? 0 : value;
	}
}

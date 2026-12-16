package com.example.ecommercebackend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.example.ecommercebackend.dto.DashboardAnalyticsResponse;
import com.example.ecommercebackend.exception.BadRequestException;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.MonthlyRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.RegistrationRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.SummaryRow;
import com.example.ecommercebackend.repository.DashboardAnalyticsRepository.InventoryRow;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class DashboardAnalyticsServiceTest {

	@Mock
	private DashboardAnalyticsRepository analytics;

	private DashboardAnalyticsService service;

	@BeforeEach
	void setUp() {
		service = new DashboardAnalyticsService(analytics);
	}

	@Test
	void buildsMonthlyBucketsAndUsesRepeatCustomersForRetentionInputs() {
		YearMonth currentMonth = YearMonth.now();
		YearMonth previousMonth = currentMonth.minusMonths(1);
		List<MonthlyRow> monthlyRows = List.of(
				monthlyRow(previousMonth, "100.00", 2, 1, 1),
				monthlyRow(currentMonth, "150.00", 3, 2, 2));
		List<RegistrationRow> registrationRows = List.of(registrationRow(currentMonth, 1));
		SummaryRow summary = summaryRow();
		InventoryRow inventory = inventoryRow();
		when(analytics.findMonthlyMetrics(any(LocalDateTime.class), any(LocalDateTime.class)))
				.thenReturn(monthlyRows);
		when(analytics.findMonthlyRegistrations(any(LocalDateTime.class), any(LocalDateTime.class)))
				.thenReturn(registrationRows);
		when(analytics.findAllTimeSummary()).thenReturn(summary);
		when(analytics.findCategorySales(any(LocalDateTime.class), any(LocalDateTime.class))).thenReturn(List.of());
		when(analytics.findTopProducts(any(LocalDateTime.class), any(LocalDateTime.class))).thenReturn(List.of());
		when(analytics.findOrderStatuses(any(LocalDateTime.class), any(LocalDateTime.class))).thenReturn(List.of());
		when(analytics.findRecentOrders()).thenReturn(List.of());
		when(analytics.findInventorySummary()).thenReturn(inventory);
		when(analytics.findCategoryInventory()).thenReturn(List.of());

		DashboardAnalyticsResponse response = service.getDashboard(6);

		assertEquals(6, response.monthly().size());
		assertEquals("150.00", response.summary().currentMonthRevenue().toPlainString());
		assertEquals("100.00", response.summary().previousMonthRevenue().toPlainString());
		assertTrue(response.summary().previousMonthComparisonAvailable());
		assertEquals(10, response.summary().customersWithOrders());
		assertEquals(4, response.summary().repeatCustomers());
		assertEquals(1, response.monthly().get(5).newCustomers());
		assertEquals(4, response.orderStatuses().size());
		assertTrue(response.monthly().get(0).revenue().compareTo(BigDecimal.ZERO) == 0);
	}

	@Test
	void rejectsUnsupportedDashboardPeriod() {
		assertThrows(BadRequestException.class, () -> service.getDashboard(3));
	}

	private static MonthlyRow monthlyRow(
			YearMonth period,
			String revenue,
			long orders,
			long fulfilled,
			long activeCustomers) {
		MonthlyRow row = mock(MonthlyRow.class);
		when(row.getYear()).thenReturn(period.getYear());
		when(row.getMonth()).thenReturn(period.getMonthValue());
		when(row.getRevenue()).thenReturn(new BigDecimal(revenue));
		when(row.getOrderCount()).thenReturn(orders);
		when(row.getFulfilledOrders()).thenReturn(fulfilled);
		when(row.getActiveCustomers()).thenReturn(activeCustomers);
		return row;
	}

	private static RegistrationRow registrationRow(YearMonth period, long count) {
		RegistrationRow row = mock(RegistrationRow.class);
		when(row.getYear()).thenReturn(period.getYear());
		when(row.getMonth()).thenReturn(period.getMonthValue());
		when(row.getCustomerCount()).thenReturn(count);
		return row;
	}

	private static SummaryRow summaryRow() {
		SummaryRow row = mock(SummaryRow.class);
		when(row.getRevenue()).thenReturn(new BigDecimal("250.00"));
		when(row.getSubtotal()).thenReturn(new BigDecimal("230.00"));
		when(row.getTaxAmount()).thenReturn(new BigDecimal("20.00"));
		when(row.getConfirmedOrders()).thenReturn(2L);
		when(row.getFulfilledOrders()).thenReturn(3L);
		when(row.getPendingOrders()).thenReturn(1L);
		when(row.getTotalOrders()).thenReturn(7L);
		when(row.getTotalCustomers()).thenReturn(12L);
		when(row.getCustomersWithOrders()).thenReturn(10L);
		when(row.getRepeatCustomers()).thenReturn(4L);
		return row;
	}

	private static InventoryRow inventoryRow() {
		InventoryRow row = mock(InventoryRow.class);
		when(row.getActiveProductCount()).thenReturn(12L);
		when(row.getOutOfStockCount()).thenReturn(1L);
		when(row.getLowStockCount()).thenReturn(2L);
		when(row.getHealthyStockCount()).thenReturn(9L);
		when(row.getInventoryValue()).thenReturn(new BigDecimal("5000.00"));
		return row;
	}
}

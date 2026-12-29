package com.example.ecommercebackend.repository;

import com.example.ecommercebackend.entity.SalesOrder;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

public interface DashboardAnalyticsRepository extends Repository<SalesOrder, Long> {

	@Query(value = """
			SELECT
				COALESCE(SUM(CASE WHEN o.order_status <> 'CANCELLED' THEN o.grand_total ELSE 0 END), 0) AS revenue,
				COALESCE(SUM(CASE WHEN o.order_status <> 'CANCELLED' THEN o.subtotal ELSE 0 END), 0) AS subtotal,
				COALESCE(SUM(CASE WHEN o.order_status <> 'CANCELLED' THEN o.tax_amount ELSE 0 END), 0) AS taxAmount,
				COUNT(CASE WHEN o.order_status = 'CONFIRMED' THEN 1 END) AS confirmedOrders,
				COUNT(CASE WHEN o.order_status = 'FULFILLED' THEN 1 END) AS fulfilledOrders,
				COUNT(CASE WHEN o.order_status = 'PENDING' THEN 1 END) AS pendingOrders,
				COUNT(*) AS totalOrders,
				(SELECT COUNT(*) FROM customers) AS totalCustomers,
				(SELECT COUNT(DISTINCT customer_id) FROM sales_orders WHERE order_status <> 'CANCELLED') AS customersWithOrders,
				(SELECT COUNT(*) FROM (
					SELECT customer_id
					FROM sales_orders
					WHERE order_status <> 'CANCELLED'
					GROUP BY customer_id
					HAVING COUNT(*) >= 2
				) AS repeat_customers) AS repeatCustomers
			FROM sales_orders o
			""", nativeQuery = true)
	SummaryRow findAllTimeSummary();

	@Query(value = """
			SELECT
				YEAR(o.order_date) AS year,
				MONTH(o.order_date) AS month,
				COALESCE(SUM(CASE WHEN o.order_status <> 'CANCELLED' THEN o.grand_total ELSE 0 END), 0) AS revenue,
				COUNT(*) AS orderCount,
				COUNT(CASE WHEN o.order_status = 'FULFILLED' THEN 1 END) AS fulfilledOrders,
				COUNT(DISTINCT CASE WHEN o.order_status <> 'CANCELLED' THEN o.customer_id END) AS activeCustomers
			FROM sales_orders o
			WHERE o.order_date >= :fromDate AND o.order_date < :untilDate
			GROUP BY YEAR(o.order_date), MONTH(o.order_date)
			ORDER BY YEAR(o.order_date), MONTH(o.order_date)
			""", nativeQuery = true)
	List<MonthlyRow> findMonthlyMetrics(
			@Param("fromDate") LocalDateTime fromDate,
			@Param("untilDate") LocalDateTime untilDate);

	@Query(value = """
			SELECT
				YEAR(c.created_at) AS year,
				MONTH(c.created_at) AS month,
				COUNT(*) AS customerCount
			FROM customers c
			WHERE c.created_at >= :fromDate AND c.created_at < :untilDate
			GROUP BY YEAR(c.created_at), MONTH(c.created_at)
			ORDER BY YEAR(c.created_at), MONTH(c.created_at)
			""", nativeQuery = true)
	List<RegistrationRow> findMonthlyRegistrations(
			@Param("fromDate") LocalDateTime fromDate,
			@Param("untilDate") LocalDateTime untilDate);

	@Query(value = """
			SELECT
				c.category_id AS categoryId,
				c.category_name AS categoryName,
				COALESCE(SUM(oi.quantity), 0) AS unitsSold,
				COALESCE(SUM(oi.line_total), 0) AS revenue
			FROM sales_orders o
			JOIN order_items oi ON oi.order_id = o.order_id
			JOIN products p ON p.product_id = oi.product_id
			JOIN categories c ON c.category_id = p.category_id
			WHERE o.order_status <> 'CANCELLED'
				AND o.order_date >= :fromDate AND o.order_date < :untilDate
			GROUP BY c.category_id, c.category_name
			ORDER BY revenue DESC, unitsSold DESC, c.category_name
			""", nativeQuery = true)
	List<CategorySalesRow> findCategorySales(
			@Param("fromDate") LocalDateTime fromDate,
			@Param("untilDate") LocalDateTime untilDate);

	@Query(value = """
			SELECT
				p.product_id AS productId,
				p.sku AS sku,
				p.product_name AS productName,
				p.image_url AS imageUrl,
				c.category_id AS categoryId,
				c.category_name AS categoryName,
				p.unit_price AS unitPrice,
				p.stock_quantity AS stockQuantity,
				COALESCE(SUM(oi.quantity), 0) AS unitsSold,
				COALESCE(SUM(oi.line_total), 0) AS revenue
			FROM sales_orders o
			JOIN order_items oi ON oi.order_id = o.order_id
			JOIN products p ON p.product_id = oi.product_id
			JOIN categories c ON c.category_id = p.category_id
			WHERE o.order_status <> 'CANCELLED'
				AND o.order_date >= :fromDate AND o.order_date < :untilDate
			GROUP BY p.product_id, p.sku, p.product_name, p.image_url,
				c.category_id, c.category_name, p.unit_price, p.stock_quantity
			ORDER BY unitsSold DESC, revenue DESC, p.product_name
			LIMIT 5
			""", nativeQuery = true)
	List<TopProductRow> findTopProducts(
			@Param("fromDate") LocalDateTime fromDate,
			@Param("untilDate") LocalDateTime untilDate);

	@Query(value = """
			SELECT o.order_status AS status, COUNT(*) AS orderCount
			FROM sales_orders o
			WHERE o.order_date >= :fromDate AND o.order_date < :untilDate
			GROUP BY o.order_status
			""", nativeQuery = true)
	List<OrderStatusRow> findOrderStatuses(
			@Param("fromDate") LocalDateTime fromDate,
			@Param("untilDate") LocalDateTime untilDate);

	@Query(value = """
			SELECT
				o.order_id AS orderId,
				o.order_number AS orderNumber,
				c.customer_id AS customerId,
				c.full_name AS customerName,
				o.order_date AS orderDate,
				o.grand_total AS grandTotal,
				o.order_status AS status
			FROM sales_orders o
			JOIN customers c ON c.customer_id = o.customer_id
			ORDER BY o.order_date DESC, o.order_id DESC
			LIMIT 6
			""", nativeQuery = true)
	List<RecentOrderRow> findRecentOrders();

	@Query(value = """
			SELECT
				COUNT(*) AS activeProductCount,
				COUNT(CASE WHEN p.stock_quantity = 0 THEN 1 END) AS outOfStockCount,
				COUNT(CASE WHEN p.stock_quantity > 0 AND p.stock_quantity <= 20 THEN 1 END) AS lowStockCount,
				COUNT(CASE WHEN p.stock_quantity > 20 THEN 1 END) AS healthyStockCount,
				COALESCE(SUM(p.stock_quantity * p.unit_price), 0) AS inventoryValue
			FROM products p
			WHERE p.active = true
			""", nativeQuery = true)
	InventoryRow findInventorySummary();

	@Query(value = """
			SELECT
				c.category_id AS categoryId,
				c.category_name AS categoryName,
				COUNT(p.product_id) AS productCount,
				COALESCE(SUM(p.stock_quantity), 0) AS unitsInStock,
				COALESCE(SUM(p.stock_quantity * p.unit_price), 0) AS inventoryValue
			FROM categories c
			LEFT JOIN products p ON p.category_id = c.category_id AND p.active = true
			WHERE c.active = true
			GROUP BY c.category_id, c.category_name
			ORDER BY inventoryValue DESC, unitsInStock DESC, c.category_name
			""", nativeQuery = true)
	List<CategoryInventoryRow> findCategoryInventory();

	interface SummaryRow {
		BigDecimal getRevenue();
		BigDecimal getSubtotal();
		BigDecimal getTaxAmount();
		Long getConfirmedOrders();
		Long getFulfilledOrders();
		Long getPendingOrders();
		Long getTotalOrders();
		Long getTotalCustomers();
		Long getCustomersWithOrders();
		Long getRepeatCustomers();
	}

	interface MonthlyRow {
		Integer getYear();
		Integer getMonth();
		BigDecimal getRevenue();
		Long getOrderCount();
		Long getFulfilledOrders();
		Long getActiveCustomers();
	}

	interface RegistrationRow {
		Integer getYear();
		Integer getMonth();
		Long getCustomerCount();
	}

	interface CategorySalesRow {
		Long getCategoryId();
		String getCategoryName();
		Long getUnitsSold();
		BigDecimal getRevenue();
	}

	interface TopProductRow {
		Long getProductId();
		String getSku();
		String getProductName();
		String getImageUrl();
		Long getCategoryId();
		String getCategoryName();
		BigDecimal getUnitPrice();
		Integer getStockQuantity();
		Long getUnitsSold();
		BigDecimal getRevenue();
	}

	interface OrderStatusRow {
		String getStatus();
		Long getOrderCount();
	}

	interface RecentOrderRow {
		Long getOrderId();
		String getOrderNumber();
		Long getCustomerId();
		String getCustomerName();
		LocalDateTime getOrderDate();
		BigDecimal getGrandTotal();
		String getStatus();
	}

	interface InventoryRow {
		Long getActiveProductCount();
		Long getOutOfStockCount();
		Long getLowStockCount();
		Long getHealthyStockCount();
		BigDecimal getInventoryValue();
	}

	interface CategoryInventoryRow {
		Long getCategoryId();
		String getCategoryName();
		Long getProductCount();
		Long getUnitsInStock();
		BigDecimal getInventoryValue();
	}
}

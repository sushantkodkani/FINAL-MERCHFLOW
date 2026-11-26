package com.example.ecommercebackend.service;

import com.example.ecommercebackend.dto.CreateOrderRequest;
import com.example.ecommercebackend.dto.OrderItemResponse;
import com.example.ecommercebackend.dto.SalesOrderResponse;
import com.example.ecommercebackend.entity.Customer;
import com.example.ecommercebackend.entity.OrderItem;
import com.example.ecommercebackend.entity.OrderStatus;
import com.example.ecommercebackend.entity.Product;
import com.example.ecommercebackend.entity.SalesOrder;
import com.example.ecommercebackend.exception.BadRequestException;
import com.example.ecommercebackend.exception.ConflictException;
import com.example.ecommercebackend.exception.ResourceNotFoundException;
import com.example.ecommercebackend.repository.CustomerRepository;
import com.example.ecommercebackend.repository.OrderItemRepository;
import com.example.ecommercebackend.repository.ProductRepository;
import com.example.ecommercebackend.repository.SalesOrderRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class SalesOrderService {

	private final SalesOrderRepository orders;
	private final OrderItemRepository orderItems;
	private final CustomerRepository customers;
	private final ProductRepository products;
	private final BigDecimal taxRate;

	public SalesOrderService(
			SalesOrderRepository orders,
			OrderItemRepository orderItems,
			CustomerRepository customers,
			ProductRepository products,
			@Value("${app.ecommerce.tax-rate:0.08}") BigDecimal taxRate) {
		if (taxRate.signum() < 0 || taxRate.compareTo(BigDecimal.ONE) > 0) {
			throw new IllegalArgumentException("TAX_RATE must be between 0 and 1");
		}
		this.orders = orders;
		this.orderItems = orderItems;
		this.customers = customers;
		this.products = products;
		this.taxRate = taxRate;
	}

	@Transactional(readOnly = true)
	public BigDecimal getTaxRate() {
		return taxRate;
	}

	@Transactional(readOnly = true)
	public List<SalesOrderResponse> findAll() {
		return orders.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public SalesOrderResponse findById(Long id) {
		return toResponse(findOrder(id));
	}

	public SalesOrderResponse create(CreateOrderRequest request) {
		Customer customer = customers.findById(request.customerId())
				.orElseThrow(() -> new ResourceNotFoundException("Customer " + request.customerId() + " was not found"));
		SalesOrder order = new SalesOrder();
		order.setOrderNumber(generateOrderNumber());
		order.setCustomer(customer);
		order.setOrderDate(LocalDateTime.now());
		order.setOrderStatus(OrderStatus.PENDING);
		order = orders.save(order);

		for (CreateOrderRequest.CreateOrderLineRequest line : request.items()) {
			Product product = findProduct(line.productId());
			if (!product.isActive()) {
				throw new BadRequestException("Product " + product.getProductName() + " is inactive");
			}
			if (line.quantity() > product.getStockQuantity()) {
				throw new ConflictException("Insufficient stock for product " + product.getProductName());
			}
			OrderItem item = new OrderItem();
			item.setSalesOrder(order);
			item.setProduct(product);
			item.setQuantity(line.quantity());
			item.setUnitPrice(product.getUnitPrice());
			item.setLineTotal(product.getUnitPrice().multiply(BigDecimal.valueOf(line.quantity())).setScale(2, RoundingMode.HALF_UP));
			orderItems.save(item);
		}
		recalculate(order);
		return toResponse(order);
	}

	public SalesOrderResponse updateStatus(Long id, OrderStatus requestedStatus) {
		SalesOrder order = lockOrder(id);
		OrderStatus current = order.getOrderStatus();
		if (current == requestedStatus) return toResponse(order);

		if (current == OrderStatus.PENDING && requestedStatus == OrderStatus.CONFIRMED) {
			List<OrderItem> items = orderItems.findAllBySalesOrder_OrderId(id).stream()
					.sorted(Comparator.comparing(item -> item.getProduct().getProductId()))
					.toList();
			if (items.isEmpty()) throw new BadRequestException("An order without items cannot be confirmed");
			Map<Long, Product> lockedProducts = new HashMap<>();
			for (OrderItem item : items) {
				Long productId = item.getProduct().getProductId();
				Product product = products.findByIdForUpdate(productId)
						.orElseThrow(() -> new ResourceNotFoundException("Product " + productId + " was not found"));
				if (!product.isActive() || product.getStockQuantity() < item.getQuantity()) {
					throw new ConflictException("Insufficient available stock to confirm product " + product.getProductName());
				}
				lockedProducts.put(productId, product);
			}
			for (OrderItem item : items) {
				Product product = lockedProducts.get(item.getProduct().getProductId());
				product.setStockQuantity(product.getStockQuantity() - item.getQuantity());
				products.save(product);
			}
		} else if (current == OrderStatus.CONFIRMED && requestedStatus == OrderStatus.CANCELLED) {
			List<OrderItem> items = orderItems.findAllBySalesOrder_OrderId(id).stream()
					.sorted(Comparator.comparing(item -> item.getProduct().getProductId()))
					.toList();
			Map<Long, Product> lockedProducts = new HashMap<>();
			for (OrderItem item : items) {
				Long productId = item.getProduct().getProductId();
				Product product = products.findByIdForUpdate(productId)
						.orElseThrow(() -> new ResourceNotFoundException("Product " + productId + " was not found"));
				if ((long) product.getStockQuantity() + item.getQuantity() > Integer.MAX_VALUE) {
					throw new ConflictException("Cannot restore stock because the product quantity would overflow");
				}
				lockedProducts.put(productId, product);
			}
			for (OrderItem item : items) {
				Product product = lockedProducts.get(item.getProduct().getProductId());
				product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
				products.save(product);
			}
		} else if (current == OrderStatus.PENDING && requestedStatus == OrderStatus.CANCELLED) {
			// Pending orders have not reserved stock.
		} else if (current == OrderStatus.CONFIRMED && requestedStatus == OrderStatus.FULFILLED) {
			// Stock was deducted when this order was confirmed.
		} else {
			throw new BadRequestException("Invalid order status transition from " + current + " to " + requestedStatus);
		}
		order.setOrderStatus(requestedStatus);
		return toResponse(orders.save(order));
	}

	public void delete(Long id) {
		SalesOrder order = lockOrder(id);
		if (order.getOrderStatus() != OrderStatus.PENDING) {
			throw new ConflictException("Only pending orders can be deleted; cancel confirmed orders to preserve history");
		}
		orderItems.deleteAll(orderItems.findAllBySalesOrder_OrderId(id));
		orders.delete(order);
	}

	void recalculate(SalesOrder order) {
		BigDecimal subtotal = orderItems.findAllBySalesOrder_OrderId(order.getOrderId()).stream()
				.map(OrderItem::getLineTotal)
				.reduce(BigDecimal.ZERO, BigDecimal::add)
				.setScale(2, RoundingMode.HALF_UP);
		BigDecimal tax = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
		order.setSubtotal(subtotal);
		order.setTaxAmount(tax);
		order.setGrandTotal(subtotal.add(tax).setScale(2, RoundingMode.HALF_UP));
		orders.save(order);
	}

	SalesOrder findOrder(Long id) {
		return orders.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order " + id + " was not found"));
	}

	SalesOrder lockOrder(Long id) {
		return orders.findByIdForUpdate(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order " + id + " was not found"));
	}

	private Product findProduct(Long id) {
		return products.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product " + id + " was not found"));
	}

	SalesOrderResponse toResponse(SalesOrder order) {
		List<OrderItemResponse> items = orderItems.findAllBySalesOrder_OrderId(order.getOrderId()).stream()
				.map(this::toItemResponse)
				.toList();
		return new SalesOrderResponse(order.getOrderId(), order.getOrderNumber(),
				order.getCustomer().getCustomerId(),
				new SalesOrderResponse.CustomerSummary(order.getCustomer().getCustomerId(),
						order.getCustomer().getFullName(), order.getCustomer().getCustomerCode()),
				order.getOrderDate(), order.getOrderStatus(), order.getSubtotal(), order.getTaxAmount(),
				order.getGrandTotal(), items);
	}

	private OrderItemResponse toItemResponse(OrderItem item) {
		return new OrderItemResponse(item.getOrderItemId(), item.getSalesOrder().getOrderId(),
				item.getProduct().getProductId(), item.getProduct().getProductName(), item.getProduct().getSku(),
				item.getProduct().getImageUrl(), item.getQuantity(), item.getUnitPrice(), item.getLineTotal());
	}

	private String generateOrderNumber() {
		return "ORD-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
				+ "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
	}
}

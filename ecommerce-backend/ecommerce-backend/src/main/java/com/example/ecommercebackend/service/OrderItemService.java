package com.example.ecommercebackend.service;

import com.example.ecommercebackend.dto.OrderItemQuantityRequest;
import com.example.ecommercebackend.dto.OrderItemRequest;
import com.example.ecommercebackend.dto.OrderItemResponse;
import com.example.ecommercebackend.entity.OrderItem;
import com.example.ecommercebackend.entity.OrderStatus;
import com.example.ecommercebackend.entity.Product;
import com.example.ecommercebackend.entity.SalesOrder;
import com.example.ecommercebackend.exception.BadRequestException;
import com.example.ecommercebackend.exception.ConflictException;
import com.example.ecommercebackend.exception.ResourceNotFoundException;
import com.example.ecommercebackend.repository.OrderItemRepository;
import com.example.ecommercebackend.repository.ProductRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class OrderItemService {

	private final OrderItemRepository orderItems;
	private final ProductRepository products;
	private final SalesOrderService salesOrders;

	public OrderItemService(OrderItemRepository orderItems, ProductRepository products, SalesOrderService salesOrders) {
		this.orderItems = orderItems;
		this.products = products;
		this.salesOrders = salesOrders;
	}

	@Transactional(readOnly = true)
	public List<OrderItemResponse> findAll() {
		return orderItems.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public OrderItemResponse findById(Long id) {
		return toResponse(findItem(id));
	}

	public OrderItemResponse create(OrderItemRequest request) {
		SalesOrder order = salesOrders.lockOrder(request.orderId());
		ensurePending(order);
		Product product = products.findById(request.productId())
				.orElseThrow(() -> new ResourceNotFoundException("Product " + request.productId() + " was not found"));
		if (!product.isActive()) throw new BadRequestException("Inactive products cannot be added to orders");
		if (request.quantity() > product.getStockQuantity()) throw new ConflictException("Requested quantity exceeds available stock");
		if (orderItems.existsBySalesOrder_OrderIdAndProduct_ProductId(order.getOrderId(), product.getProductId())) {
			throw new ConflictException("This product is already on the order; update its quantity instead");
		}
		OrderItem item = new OrderItem();
		item.setSalesOrder(order);
		item.setProduct(product);
		item.setQuantity(request.quantity());
		item.setUnitPrice(product.getUnitPrice());
		updateTotal(item);
		item = orderItems.save(item);
		salesOrders.recalculate(order);
		return toResponse(item);
	}

	public OrderItemResponse updateQuantity(Long id, OrderItemQuantityRequest request) {
		OrderItem item = findItem(id);
		SalesOrder order = salesOrders.lockOrder(item.getSalesOrder().getOrderId());
		ensurePending(order);
		if (request.quantity() > item.getProduct().getStockQuantity()) {
			throw new ConflictException("Requested quantity exceeds available stock");
		}
		item.setQuantity(request.quantity());
		updateTotal(item);
		item = orderItems.save(item);
		salesOrders.recalculate(order);
		return toResponse(item);
	}

	public void delete(Long id) {
		OrderItem item = findItem(id);
		SalesOrder order = salesOrders.lockOrder(item.getSalesOrder().getOrderId());
		ensurePending(order);
		orderItems.delete(item);
		salesOrders.recalculate(order);
	}

	private void ensurePending(SalesOrder order) {
		if (order.getOrderStatus() != OrderStatus.PENDING) {
			throw new BadRequestException("Order items can only be changed while an order is pending");
		}
	}

	private void updateTotal(OrderItem item) {
		item.setLineTotal(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()))
				.setScale(2, RoundingMode.HALF_UP));
	}

	private OrderItem findItem(Long id) {
		return orderItems.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Order item " + id + " was not found"));
	}

	private OrderItemResponse toResponse(OrderItem item) {
		return new OrderItemResponse(item.getOrderItemId(), item.getSalesOrder().getOrderId(),
				item.getProduct().getProductId(), item.getProduct().getProductName(), item.getProduct().getSku(),
				item.getProduct().getImageUrl(),
				item.getQuantity(), item.getUnitPrice(), item.getLineTotal());
	}
}

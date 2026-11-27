package com.example.ecommercebackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.ecommercebackend.entity.OrderItem;
import java.util.List;

public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
	List<OrderItem> findAllBySalesOrder_OrderId(Long orderId);

	List<OrderItem> findAllByProduct_ProductId(Long productId);

	boolean existsByProduct_ProductId(Long productId);

	boolean existsBySalesOrder_OrderIdAndProduct_ProductId(Long orderId, Long productId);

	boolean existsBySalesOrder_OrderIdAndProduct_ProductIdAndOrderItemIdNot(Long orderId, Long productId, Long orderItemId);
}

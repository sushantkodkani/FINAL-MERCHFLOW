package com.example.ecommercebackend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.example.ecommercebackend.entity.OrderItem;
import com.example.ecommercebackend.entity.OrderStatus;
import com.example.ecommercebackend.entity.Product;
import com.example.ecommercebackend.entity.SalesOrder;
import com.example.ecommercebackend.exception.ConflictException;
import com.example.ecommercebackend.repository.CategoryRepository;
import com.example.ecommercebackend.repository.OrderItemRepository;
import com.example.ecommercebackend.repository.ProductRepository;
import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

	@Mock
	private ProductRepository products;

	@Mock
	private CategoryRepository categories;

	@Mock
	private OrderItemRepository orderItems;

	private ProductService service;

	@BeforeEach
	void setUp() {
		service = new ProductService(products, categories, orderItems);
	}

	@Test
	void deleteDetachesOrderItemsForFinalizedOrdersAndPreservesProductSnapshot() {
		Product product = product();
		OrderItem item = orderItem(product, OrderStatus.FULFILLED);
		when(products.findById(12L)).thenReturn(Optional.of(product));
		when(orderItems.findAllByProduct_ProductId(12L)).thenReturn(List.of(item));

		service.delete(12L);

		assertNull(item.getProduct());
		assertEquals(12L, item.getProductId());
		assertEquals("Historical product", item.getProductName());
		assertEquals("HIST-12", item.getSku());
		assertEquals("/images/historical.png", item.getImageUrl());
		verify(orderItems).saveAll(List.of(item));
		verify(orderItems).flush();
		verify(products).delete(product);
	}

	@Test
	void deleteRejectsProductsUsedByPendingOrders() {
		Product product = product();
		OrderItem item = orderItem(product, OrderStatus.PENDING);
		when(products.findById(12L)).thenReturn(Optional.of(product));
		when(orderItems.findAllByProduct_ProductId(12L)).thenReturn(List.of(item));

		assertThrows(ConflictException.class, () -> service.delete(12L));

		verify(orderItems, never()).saveAll(List.of(item));
		verify(products, never()).delete(product);
	}

	private static Product product() {
		Product product = new Product();
		product.setProductId(12L);
		product.setProductName("Historical product");
		product.setSku("HIST-12");
		product.setImageUrl("/images/historical.png");
		return product;
	}

	private static OrderItem orderItem(Product product, OrderStatus status) {
		SalesOrder order = new SalesOrder();
		order.setOrderStatus(status);
		OrderItem item = new OrderItem();
		item.setProduct(product);
		item.setSalesOrder(order);
		return item;
	}
}

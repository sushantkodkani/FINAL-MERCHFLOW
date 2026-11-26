package com.example.ecommercebackend.controller;

import com.example.ecommercebackend.dto.OrderItemQuantityRequest;
import com.example.ecommercebackend.dto.OrderItemRequest;
import com.example.ecommercebackend.dto.OrderItemResponse;
import com.example.ecommercebackend.service.OrderItemService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/order-items")
public class OrderItemController {

	private final OrderItemService service;

	public OrderItemController(OrderItemService service) {
		this.service = service;
	}

	@GetMapping
	public List<OrderItemResponse> findAll() {
		return service.findAll();
	}

	@GetMapping("/{id}")
	public OrderItemResponse findById(@PathVariable Long id) {
		return service.findById(id);
	}

	@PostMapping
	public ResponseEntity<OrderItemResponse> create(@Valid @RequestBody OrderItemRequest request) {
		OrderItemResponse created = service.create(request);
		return ResponseEntity.created(URI.create("/api/order-items/" + created.orderItemId())).body(created);
	}

	@PutMapping("/{id}")
	public OrderItemResponse update(
			@PathVariable Long id,
			@Valid @RequestBody OrderItemQuantityRequest request) {
		return service.updateQuantity(id, request);
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}
}

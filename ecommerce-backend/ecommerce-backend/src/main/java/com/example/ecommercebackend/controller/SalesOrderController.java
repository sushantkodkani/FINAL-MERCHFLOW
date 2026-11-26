package com.example.ecommercebackend.controller;

import com.example.ecommercebackend.dto.CreateOrderRequest;
import com.example.ecommercebackend.dto.OrderStatusRequest;
import com.example.ecommercebackend.dto.SalesOrderResponse;
import com.example.ecommercebackend.service.SalesOrderService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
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
@RequestMapping("/api/orders")
public class SalesOrderController {

	private final SalesOrderService service;

	public SalesOrderController(SalesOrderService service) {
		this.service = service;
	}

	@GetMapping
	public List<SalesOrderResponse> findAll() {
		return service.findAll();
	}

	@GetMapping("/tax-rate")
	public BigDecimal getTaxRate() {
		return service.getTaxRate();
	}

	@GetMapping("/{id}")
	public SalesOrderResponse findById(@PathVariable Long id) {
		return service.findById(id);
	}

	@PostMapping
	public ResponseEntity<SalesOrderResponse> create(@Valid @RequestBody CreateOrderRequest request) {
		SalesOrderResponse created = service.create(request);
		return ResponseEntity.created(URI.create("/api/orders/" + created.orderId())).body(created);
	}

	@PutMapping("/{id}")
	public SalesOrderResponse updateStatus(
			@PathVariable Long id,
			@Valid @RequestBody OrderStatusRequest request) {
		return service.updateStatus(id, request.orderStatus());
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}
}

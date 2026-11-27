package com.example.ecommercebackend.controller;

import com.example.ecommercebackend.dto.CreateOrderRequest;
import com.example.ecommercebackend.dto.OrderStatusRequest;
import com.example.ecommercebackend.dto.SalesOrderResponse;
import com.example.ecommercebackend.exception.BadRequestException;
import com.example.ecommercebackend.service.SalesOrderService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.time.format.ResolverStyle;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class SalesOrderController {

	private static final DateTimeFormatter DAY_MONTH_YEAR =
			DateTimeFormatter.ofPattern("dd-MM-uuuu").withResolverStyle(ResolverStyle.STRICT);

	private final SalesOrderService service;

	public SalesOrderController(SalesOrderService service) {
		this.service = service;
	}

	@GetMapping
	public List<SalesOrderResponse> findAll(
			@RequestParam(required = false) List<String> statuses,
			@RequestParam(required = false) List<Long> customerIds,
			@RequestParam(required = false) String fromDate,
			@RequestParam(required = false) String tillDate,
			@RequestParam(required = false) String searchField,
			@RequestParam(required = false) String searchQuery) {
		return service.search(statuses, customerIds, parseDate(fromDate), parseDate(tillDate), searchField, searchQuery);
	}

	private LocalDate parseDate(String value) {
		if (!StringUtils.hasText(value)) return null;
		String date = value.trim();
		try {
			return LocalDate.parse(date, DateTimeFormatter.ISO_LOCAL_DATE);
		} catch (DateTimeParseException ignored) {
			try {
				return LocalDate.parse(date, DAY_MONTH_YEAR);
			} catch (DateTimeParseException exception) {
				throw new BadRequestException("Order dates must use yyyy-MM-dd or dd-MM-yyyy format");
			}
		}
	}

	@GetMapping("/count")
	public long count() {
		return service.count();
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

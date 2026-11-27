package com.example.ecommercebackend.controller;

import com.example.ecommercebackend.dto.ProductRequest;
import com.example.ecommercebackend.dto.ProductResponse;
import com.example.ecommercebackend.dto.ImageUploadResponse;
import com.example.ecommercebackend.service.ProductImageStorageService;
import com.example.ecommercebackend.service.ProductService;
import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import java.net.URI;
import java.io.IOException;
import java.util.List;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/products")
public class ProductController {

	private final ProductService service;
	private final ProductImageStorageService images;

	public ProductController(ProductService service, ProductImageStorageService images) {
		this.service = service;
		this.images = images;
	}

	@GetMapping
	public List<ProductResponse> findAll() {
		return service.findAll();
	}

	@GetMapping("/{id}")
	public ProductResponse findById(@PathVariable Long id) {
		return service.findById(id);
	}

	@PostMapping
	public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductRequest request) {
		ProductResponse created = service.create(request);
		return ResponseEntity.created(URI.create("/api/products/" + created.productId())).body(created);
	}

	@PostMapping(value = "/images", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@Operation(summary = "Upload a product image",
			description = "Stores a JPEG, PNG, GIF, or WebP image up to 5 MB in local static storage. Save the returned imageUrl on the product.")
	@ApiResponses({
			@ApiResponse(responseCode = "200", description = "Image uploaded"),
			@ApiResponse(responseCode = "400", description = "Image type or size is not supported")
	})
	public ImageUploadResponse uploadImage(@RequestPart("image") MultipartFile image) throws IOException {
		return new ImageUploadResponse(images.store(image));
	}

	@PutMapping("/{id}")
	@Operation(summary = "Update an existing product",
			description = "Use a productId returned by GET /api/products in the path. The request body contains the product fields to save.")
	@ApiResponses({
			@ApiResponse(responseCode = "200", description = "Product updated"),
			@ApiResponse(responseCode = "400", description = "Request validation failed"),
			@ApiResponse(responseCode = "404", description = "No product exists with the supplied productId"),
			@ApiResponse(responseCode = "409", description = "The SKU is already in use")
	})
	public ProductResponse update(
			@Parameter(description = "Existing productId from GET /api/products", example = "1")
			@PathVariable Long id,
			@Valid @RequestBody ProductRequest request) {
		return service.update(id, request);
	}

	@DeleteMapping("/{id}")
	@Operation(summary = "Delete a product",
			description = "Products referenced only by cancelled or fulfilled orders can be deleted; their order lines retain product snapshots. A product referenced by a pending or confirmed order cannot be deleted because the order still needs the product for inventory processing.")
	@ApiResponses({
			@ApiResponse(responseCode = "204", description = "Product deleted"),
			@ApiResponse(responseCode = "404", description = "No product exists with the supplied productId"),
			@ApiResponse(responseCode = "409", description = "The product is referenced by a pending or confirmed order; cancel a pending order or complete a confirmed order first")
	})
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		service.delete(id);
		return ResponseEntity.noContent().build();
	}
}

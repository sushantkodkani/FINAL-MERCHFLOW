package com.example.ecommercebackend.service;

import com.example.ecommercebackend.dto.ProductRequest;
import com.example.ecommercebackend.dto.ProductResponse;
import com.example.ecommercebackend.entity.Category;
import com.example.ecommercebackend.entity.OrderItem;
import com.example.ecommercebackend.entity.OrderStatus;
import com.example.ecommercebackend.entity.Product;
import com.example.ecommercebackend.exception.ConflictException;
import com.example.ecommercebackend.exception.ResourceNotFoundException;
import com.example.ecommercebackend.repository.CategoryRepository;
import com.example.ecommercebackend.repository.OrderItemRepository;
import com.example.ecommercebackend.repository.ProductRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProductService {

	private final ProductRepository products;
	private final CategoryRepository categories;
	private final OrderItemRepository orderItems;

	public ProductService(ProductRepository products, CategoryRepository categories, OrderItemRepository orderItems) {
		this.products = products;
		this.categories = categories;
		this.orderItems = orderItems;
	}

	@Transactional(readOnly = true)
	public List<ProductResponse> findAll() {
		return products.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public ProductResponse findById(Long id) {
		return toResponse(findProduct(id));
	}

	public ProductResponse create(ProductRequest request) {
		if (products.existsBySkuIgnoreCase(request.sku().trim())) {
			throw new ConflictException("SKU is already in use");
		}
		Product product = new Product();
		apply(product, request);
		return toResponse(products.save(product));
	}

	public ProductResponse update(Long id, ProductRequest request) {
		Product product = findProduct(id);
		if (products.existsBySkuIgnoreCaseAndProductIdNot(request.sku().trim(), id)) {
			throw new ConflictException("SKU is already in use");
		}
		apply(product, request);
		return toResponse(products.save(product));
	}

	public void delete(Long id) {
		Product product = findProduct(id);
		List<OrderItem> referencedItems = orderItems.findAllByProduct_ProductId(id);
		boolean usedByActiveOrder = referencedItems.stream().anyMatch((item) -> {
			OrderStatus status = item.getSalesOrder().getOrderStatus();
			return status == OrderStatus.PENDING || status == OrderStatus.CONFIRMED;
		});
		if (usedByActiveOrder) {
			throw new ConflictException("Cannot delete a product referenced by a pending or confirmed order; cancel a pending order or complete a confirmed order first");
		}
		referencedItems.forEach(OrderItem::detachProductForHistory);
		orderItems.saveAll(referencedItems);
		orderItems.flush();
		products.delete(product);
	}

	private void apply(Product product, ProductRequest request) {
		Category category = categories.findById(request.categoryId())
				.orElseThrow(() -> new ResourceNotFoundException("Category " + request.categoryId() + " was not found"));
		product.setSku(request.sku().trim());
		product.setProductName(request.productName().trim());
		product.setCategory(category);
		product.setUnitPrice(request.unitPrice());
		product.setStockQuantity(request.stockQuantity());
		product.setDescription(request.description());
		if (request.imageUrl() != null) {
			product.setImageUrl(request.imageUrl().isBlank() ? null : request.imageUrl().trim());
		}
		if (request.active() != null) product.setActive(request.active());
	}

	private Product findProduct(Long id) {
		return products.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Product " + id + " was not found"));
	}

	private ProductResponse toResponse(Product product) {
		return new ProductResponse(product.getProductId(), product.getSku(), product.getProductName(),
				product.getCategory().getCategoryId(), product.getCategory().getCategoryName(),
				product.getUnitPrice(), product.getStockQuantity(), product.getDescription(),
				product.getImageUrl(), product.isActive());
	}
}

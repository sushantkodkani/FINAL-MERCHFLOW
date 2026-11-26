package com.example.ecommercebackend.service;

import com.example.ecommercebackend.dto.CategoryRequest;
import com.example.ecommercebackend.dto.CategoryResponse;
import com.example.ecommercebackend.entity.Category;
import com.example.ecommercebackend.exception.ConflictException;
import com.example.ecommercebackend.exception.ResourceNotFoundException;
import com.example.ecommercebackend.repository.CategoryRepository;
import com.example.ecommercebackend.repository.ProductRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CategoryService {

	private final CategoryRepository categories;
	private final ProductRepository products;

	public CategoryService(CategoryRepository categories, ProductRepository products) {
		this.categories = categories;
		this.products = products;
	}

	@Transactional(readOnly = true)
	public List<CategoryResponse> findAll() {
		return categories.findAll().stream().map(this::toResponse).toList();
	}

	@Transactional(readOnly = true)
	public CategoryResponse findById(Long id) {
		return toResponse(findCategory(id));
	}

	public CategoryResponse create(CategoryRequest request) {
		if (categories.existsByCategoryNameIgnoreCase(request.categoryName().trim())) {
			throw new ConflictException("Category name is already in use");
		}
		Category category = new Category();
		apply(category, request);
		return toResponse(categories.save(category));
	}

	public CategoryResponse update(Long id, CategoryRequest request) {
		Category category = findCategory(id);
		if (!category.getCategoryName().equalsIgnoreCase(request.categoryName().trim())
				&& categories.existsByCategoryNameIgnoreCase(request.categoryName().trim())) {
			throw new ConflictException("Category name is already in use");
		}
		apply(category, request);
		return toResponse(categories.save(category));
	}

	public void delete(Long id) {
		Category category = findCategory(id);
		if (products.existsByCategory_CategoryId(id)) {
			throw new ConflictException("Cannot delete a category while products reference it");
		}
		categories.delete(category);
	}

	private Category findCategory(Long id) {
		return categories.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Category " + id + " was not found"));
	}

	private void apply(Category category, CategoryRequest request) {
		category.setCategoryName(request.categoryName().trim());
		category.setDescription(request.description());
		if (request.active() != null) category.setActive(request.active());
	}

	private CategoryResponse toResponse(Category category) {
		return new CategoryResponse(category.getCategoryId(), category.getCategoryName(),
				category.getDescription(), category.isActive());
	}
}

package com.example.ecommercebackend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.example.ecommercebackend.entity.Product;
import jakarta.persistence.LockModeType;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long> {
	boolean existsBySkuIgnoreCase(String sku);

	boolean existsBySkuIgnoreCaseAndProductIdNot(String sku, Long productId);

	boolean existsByCategory_CategoryId(Long categoryId);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select p from Product p where p.productId = :id")
	Optional<Product> findByIdForUpdate(@Param("id") Long id);
}

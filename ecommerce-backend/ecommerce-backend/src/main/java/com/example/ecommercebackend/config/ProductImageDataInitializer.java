package com.example.ecommercebackend.config;

import com.example.ecommercebackend.entity.Product;
import com.example.ecommercebackend.repository.ProductRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ProductImageDataInitializer implements ApplicationRunner {

	private static final String DUMMYJSON_IMAGE_ROOT = "https://cdn.dummyjson.com/product-images/";
	private static final String NOTEBOOK_IMAGE =
			"https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=85";
	private static final Map<String, String> SAMPLE_PRODUCT_IMAGES = Map.of(
			"ELEC-1001", "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=85",
			"ELEC-1002", "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=85",
			"HOME-2001", "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85",
			"OFF-3001", NOTEBOOK_IMAGE);

	private final ProductRepository products;

	public ProductImageDataInitializer(ProductRepository products) {
		this.products = products;
	}

	@Override
	@Transactional
	public void run(ApplicationArguments args) {
		List<Product> changedProducts = new ArrayList<>();
		for (Product product : products.findAll()) {
			if (product.getImageUrl() != null && !product.getImageUrl().isBlank()) {
				continue;
			}
			product.setImageUrl(resolveImage(product));
			changedProducts.add(product);
		}
		if (!changedProducts.isEmpty()) {
			products.saveAll(changedProducts);
		}
	}

	private String resolveImage(Product product) {
		String knownImage = SAMPLE_PRODUCT_IMAGES.get(product.getSku().toUpperCase(Locale.ROOT));
		if (knownImage != null) {
			return knownImage;
		}

		String name = product.getProductName().trim();
		String sku = product.getSku();
		if (sku.matches("(?i)DUMMYJSON-\\d{4}")) {
			int productNumber = Integer.parseInt(sku.substring(sku.length() - 4));
			String category = dummyJsonCategory(productNumber);
			if (category != null) {
				return DUMMYJSON_IMAGE_ROOT + category + "/" + slug(name) + "/1.webp";
			}
		}

		String searchable = (sku + " " + name).toLowerCase(Locale.ROOT);
		if (searchable.contains("mascara")) return DUMMYJSON_IMAGE_ROOT + "beauty/essence-mascara-lash-princess/1.webp";
		if (searchable.contains("palette") || searchable.contains("eyeshadow")) {
			return DUMMYJSON_IMAGE_ROOT + "beauty/eyeshadow-palette-with-mirror/1.webp";
		}
		if (searchable.contains("powder")) return DUMMYJSON_IMAGE_ROOT + "beauty/powder-canister/1.webp";
		if (searchable.contains("lipstick")) return DUMMYJSON_IMAGE_ROOT + "beauty/red-lipstick/1.webp";
		if (searchable.contains("chair")) {
			return DUMMYJSON_IMAGE_ROOT + "furniture/knoll-saarinen-executive-conference-chair/1.webp";
		}
		if (searchable.contains("hub")) {
			return "https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=85";
		}
		if (searchable.contains("mug") || searchable.contains("travel cup")) {
			return "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85";
		}
		if (searchable.contains("notebook") || searchable.contains("journal")) return NOTEBOOK_IMAGE;

		String category = product.getCategory().getCategoryName().toLowerCase(Locale.ROOT);
		if (category.contains("beauty")) return DUMMYJSON_IMAGE_ROOT + "beauty/essence-mascara-lash-princess/1.webp";
		if (category.contains("grocer")) return DUMMYJSON_IMAGE_ROOT + "groceries/apple/1.webp";
		if (category.contains("electronic")) {
			return DUMMYJSON_IMAGE_ROOT + "mobile-accessories/amazon-echo-plus/1.webp";
		}
		if (category.contains("office")) return NOTEBOOK_IMAGE;
		return DUMMYJSON_IMAGE_ROOT + "home-decoration/plant-pot/1.webp";
	}

	private String dummyJsonCategory(int productNumber) {
		if (productNumber >= 1 && productNumber <= 5) return "beauty";
		if (productNumber >= 6 && productNumber <= 10) return "fragrances";
		if (productNumber >= 11 && productNumber <= 15) return "furniture";
		if (productNumber >= 16 && productNumber <= 42) return "groceries";
		if (productNumber >= 43 && productNumber <= 47) return "home-decoration";
		if (productNumber >= 48 && productNumber <= 50) return "kitchen-accessories";
		return null;
	}

	private String slug(String productName) {
		return productName.toLowerCase(Locale.ROOT)
				.trim()
				.replace("&", "and")
				.replaceAll("[/\\\\]+", "-")
				.replaceAll("\\s+", "-");
	}
}

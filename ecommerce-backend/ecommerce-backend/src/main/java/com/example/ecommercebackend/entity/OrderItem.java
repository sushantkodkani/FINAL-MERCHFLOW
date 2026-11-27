package com.example.ecommercebackend.entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "order_items", uniqueConstraints = {
		@UniqueConstraint(name = "uk_order_item_order_product", columnNames = { "order_id", "product_id" }) })
public class OrderItem {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "order_item_id")
	private Long orderItemId;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "order_id", nullable = false)
	private SalesOrder salesOrder;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "product_id")
	private Product product;

	@Column(name = "historical_product_id")
	private Long historicalProductId;

	@Column(name = "historical_product_name", length = 150)
	private String historicalProductName;

	@Column(name = "historical_sku", length = 50)
	private String historicalSku;

	@Column(name = "historical_image_url", length = 500)
	private String historicalImageUrl;

	@Column(nullable = false)
	private int quantity;

	@Column(name = "unit_price", nullable = false, precision = 12, scale = 2)
	private BigDecimal unitPrice;

	@Column(name = "line_total", nullable = false, precision = 12, scale = 2)
	private BigDecimal lineTotal;

	public OrderItem() {
	}

	public Long getOrderItemId() {
		return orderItemId;
	}

	public void setOrderItemId(Long orderItemId) {
		this.orderItemId = orderItemId;
	}

	public SalesOrder getSalesOrder() {
		return salesOrder;
	}

	public void setSalesOrder(SalesOrder salesOrder) {
		this.salesOrder = salesOrder;
	}

	public Product getProduct() {
		return product;
	}

	public void setProduct(Product product) {
		this.product = product;
	}

	public Long getProductId() {
		return product != null ? product.getProductId() : historicalProductId;
	}

	public String getProductName() {
		return product != null ? product.getProductName() : historicalProductName;
	}

	public String getSku() {
		return product != null ? product.getSku() : historicalSku;
	}

	public String getImageUrl() {
		return product != null ? product.getImageUrl() : historicalImageUrl;
	}

	public void detachProductForHistory() {
		if (product == null) return;
		historicalProductId = product.getProductId();
		historicalProductName = product.getProductName();
		historicalSku = product.getSku();
		historicalImageUrl = product.getImageUrl();
		product = null;
	}

	public int getQuantity() {
		return quantity;
	}

	public void setQuantity(int quantity) {
		this.quantity = quantity;
	}

	public BigDecimal getUnitPrice() {
		return unitPrice;
	}

	public void setUnitPrice(BigDecimal unitPrice) {
		this.unitPrice = unitPrice;
	}

	public BigDecimal getLineTotal() {
		return lineTotal;
	}

	public void setLineTotal(BigDecimal lineTotal) {
		this.lineTotal = lineTotal;
	}
}

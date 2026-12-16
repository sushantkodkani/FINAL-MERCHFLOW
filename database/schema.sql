CREATE DATABASE IF NOT EXISTS ecommerce_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE ecommerce_db;

CREATE TABLE IF NOT EXISTS categories (
  category_id BIGINT NOT NULL AUTO_INCREMENT,
  category_name VARCHAR(100) NOT NULL,
  description VARCHAR(500),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (category_id),
  CONSTRAINT uk_categories_category_name UNIQUE (category_name)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS products (
  product_id BIGINT NOT NULL AUTO_INCREMENT,
  sku VARCHAR(50) NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  category_id BIGINT NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  stock_quantity INT NOT NULL,
  description VARCHAR(1000),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  PRIMARY KEY (product_id),
  CONSTRAINT uk_products_sku UNIQUE (sku),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id)
    REFERENCES categories (category_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_products_unit_price CHECK (unit_price > 0),
  CONSTRAINT chk_products_stock_quantity CHECK (stock_quantity >= 0)
) ENGINE=InnoDB;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) NULL AFTER description;

CREATE TABLE IF NOT EXISTS customers (
  customer_id BIGINT NOT NULL AUTO_INCREMENT,
  customer_code VARCHAR(50) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(254) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  billing_address VARCHAR(500) NOT NULL,
  shipping_address VARCHAR(500) NOT NULL,
  created_at DATETIME(6) NULL,
  PRIMARY KEY (customer_id),
  CONSTRAINT uk_customers_customer_code UNIQUE (customer_code)
) ENGINE=InnoDB;

ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS created_at DATETIME(6) NULL;

CREATE TABLE IF NOT EXISTS sales_orders (
  order_id BIGINT NOT NULL AUTO_INCREMENT,
  order_number VARCHAR(50) NOT NULL,
  customer_id BIGINT NOT NULL,
  order_date DATETIME(6) NOT NULL,
  order_status VARCHAR(20) NOT NULL,
  subtotal DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  tax_amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  grand_total DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (order_id),
  CONSTRAINT uk_sales_orders_order_number UNIQUE (order_number),
  CONSTRAINT fk_sales_orders_customer FOREIGN KEY (customer_id)
    REFERENCES customers (customer_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_sales_orders_status CHECK (order_status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'FULFILLED'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (
  order_item_id BIGINT NOT NULL AUTO_INCREMENT,
  order_id BIGINT NOT NULL,
  product_id BIGINT NULL,
  historical_product_id BIGINT NULL,
  historical_product_name VARCHAR(150) NULL,
  historical_sku VARCHAR(50) NULL,
  historical_image_url VARCHAR(500) NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(12,2) NOT NULL,
  line_total DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (order_item_id),
  CONSTRAINT uk_order_item_order_product UNIQUE (order_id, product_id),
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id)
    REFERENCES sales_orders (order_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id)
    REFERENCES products (product_id) ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT chk_order_items_quantity CHECK (quantity > 0),
  CONSTRAINT chk_order_items_unit_price CHECK (unit_price > 0),
  CONSTRAINT chk_order_items_line_total CHECK (line_total >= 0)
) ENGINE=InnoDB;

ALTER TABLE order_items
  MODIFY COLUMN product_id BIGINT NULL;

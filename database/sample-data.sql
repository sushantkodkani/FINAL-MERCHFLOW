USE ecommerce_db;

INSERT INTO categories (category_id, category_name, description, active) VALUES
  (1, 'Electronics', 'Devices and personal technology', TRUE),
  (2, 'Home and Kitchen', 'Useful products for home and kitchen', TRUE),
  (3, 'Office Supplies', 'Stationery and office essentials', TRUE);

INSERT INTO products
  (product_id, sku, product_name, category_id, unit_price, stock_quantity, description, image_url, active) VALUES
  (1, 'ELEC-1001', 'Wireless Mouse', 1, 24.99, 79, 'Ergonomic wireless mouse',
   'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=85', TRUE),
  (2, 'ELEC-1002', 'USB-C Hub', 1, 49.50, 34, 'Seven-port USB-C hub',
   'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=85', TRUE),
  (3, 'HOME-2001', 'Insulated Travel Mug', 2, 18.75, 60, 'Stainless steel 450 ml travel mug',
   'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85', TRUE),
  (4, 'OFF-3001', 'Hardcover Notebook', 3, 8.25, 120, 'A5 lined hardcover notebook',
   'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=85', TRUE);

UPDATE products
SET image_url = CASE sku
  WHEN 'ELEC-1001' THEN 'https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=800&q=85'
  WHEN 'ELEC-1002' THEN 'https://images.unsplash.com/photo-1625842268584-8f3296236761?auto=format&fit=crop&w=800&q=85'
  WHEN 'HOME-2001' THEN 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=85'
  WHEN 'OFF-3001' THEN 'https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=800&q=85'
END
WHERE sku IN ('ELEC-1001', 'ELEC-1002', 'HOME-2001', 'OFF-3001')
  AND (image_url IS NULL OR TRIM(image_url) = '');

UPDATE products
SET image_url = CONCAT(
  'https://cdn.dummyjson.com/product-images/',
  CASE
    WHEN CAST(RIGHT(sku, 4) AS UNSIGNED) BETWEEN 1 AND 5 THEN 'beauty'
    WHEN CAST(RIGHT(sku, 4) AS UNSIGNED) BETWEEN 6 AND 10 THEN 'fragrances'
    WHEN CAST(RIGHT(sku, 4) AS UNSIGNED) BETWEEN 11 AND 15 THEN 'furniture'
    WHEN CAST(RIGHT(sku, 4) AS UNSIGNED) BETWEEN 16 AND 42 THEN 'groceries'
    WHEN CAST(RIGHT(sku, 4) AS UNSIGNED) BETWEEN 43 AND 47 THEN 'home-decoration'
    WHEN CAST(RIGHT(sku, 4) AS UNSIGNED) BETWEEN 48 AND 50 THEN 'kitchen-accessories'
  END,
  '/',
  REPLACE(REPLACE(LOWER(TRIM(product_name)), '&', 'and'), ' ', '-'),
  '/1.webp'
)
WHERE sku REGEXP '^DUMMYJSON-[0-9]{4}$'
  AND CAST(RIGHT(sku, 4) AS UNSIGNED) BETWEEN 1 AND 50
  AND (image_url IS NULL OR TRIM(image_url) = '');

INSERT INTO customers
  (customer_id, customer_code, full_name, email, phone, billing_address, shipping_address) VALUES
  (1, 'CUST-1001', 'Jordan Lee', 'jordan.lee@example.com', '+1-555-0101',
   '100 Market Street, Springfield', '100 Market Street, Springfield'),
  (2, 'CUST-1002', 'Taylor Morgan', 'taylor.morgan@example.com', '+1-555-0102',
   '25 Oak Avenue, Riverside', '25 Oak Avenue, Riverside');

INSERT INTO sales_orders
  (order_id, order_number, customer_id, order_date, order_status, subtotal, tax_amount, grand_total) VALUES
  (1, 'ORD-2026-0001', 1, '2026-01-15 10:30:00', 'FULFILLED', 74.49, 5.96, 80.45);

INSERT INTO order_items
  (order_item_id, order_id, product_id, quantity, unit_price, line_total) VALUES
  (1, 1, 1, 1, 24.99, 24.99),
  (2, 1, 2, 1, 49.50, 49.50);

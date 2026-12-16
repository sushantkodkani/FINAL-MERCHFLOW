USE ecommerce_db;

-- This migration assumes the current category IDs: 1, 3, 4, 5, 6, and 7.
-- Product category_id values follow these changes through ON UPDATE CASCADE.
START TRANSACTION;

UPDATE categories SET category_id = 103 WHERE category_id = 3 AND category_name = 'Office Supplies';
UPDATE categories SET category_id = 104 WHERE category_id = 4 AND category_name = 'Audio & Accessories';
UPDATE categories SET category_id = 105 WHERE category_id = 5 AND category_name = 'Home Appliances';
UPDATE categories SET category_id = 106 WHERE category_id = 6 AND category_name = 'Home & Living';
UPDATE categories SET category_id = 107 WHERE category_id = 7 AND category_name = 'Kitchenware';

UPDATE categories SET category_id = 2 WHERE category_id = 103 AND category_name = 'Office Supplies';
UPDATE categories SET category_id = 3 WHERE category_id = 104 AND category_name = 'Audio & Accessories';
UPDATE categories SET category_id = 4 WHERE category_id = 105 AND category_name = 'Home Appliances';
UPDATE categories SET category_id = 5 WHERE category_id = 106 AND category_name = 'Home & Living';
UPDATE categories SET category_id = 6 WHERE category_id = 107 AND category_name = 'Kitchenware';

COMMIT;

ALTER TABLE categories AUTO_INCREMENT = 7;

SELECT c.category_id, c.category_name, COUNT(p.product_id) AS product_count
FROM categories c
LEFT JOIN products p ON p.category_id = c.category_id
GROUP BY c.category_id, c.category_name
ORDER BY c.category_id;

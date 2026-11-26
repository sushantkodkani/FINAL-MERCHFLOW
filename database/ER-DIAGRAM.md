# E-Commerce Database ER Diagram

The schema targets MySQL 8+ with InnoDB. The default configurable tax rate is
8% (`TAX_RATE=0.08`); the backend owns all order-total calculations.

```mermaid
erDiagram
    CATEGORY ||--o{ PRODUCT : contains
    CUSTOMER ||--o{ SALES_ORDER : places
    SALES_ORDER ||--|{ ORDER_ITEM : includes
    PRODUCT ||--o{ ORDER_ITEM : appears_in

    CATEGORY {
        BIGINT category_id PK
        VARCHAR category_name UK
        VARCHAR description
        BOOLEAN active
    }
    PRODUCT {
        BIGINT product_id PK
        VARCHAR sku UK
        VARCHAR product_name
        BIGINT category_id FK
        DECIMAL unit_price
        INT stock_quantity
        VARCHAR description
        BOOLEAN active
    }
    CUSTOMER {
        BIGINT customer_id PK
        VARCHAR customer_code UK
        VARCHAR full_name
        VARCHAR email
        VARCHAR phone
        VARCHAR billing_address
        VARCHAR shipping_address
    }
    SALES_ORDER {
        BIGINT order_id PK
        VARCHAR order_number UK
        BIGINT customer_id FK
        DATETIME order_date
        VARCHAR order_status
        DECIMAL subtotal
        DECIMAL tax_amount
        DECIMAL grand_total
    }
    ORDER_ITEM {
        BIGINT order_item_id PK
        BIGINT order_id FK
        BIGINT product_id FK
        INT quantity
        DECIMAL unit_price
        DECIMAL line_total
    }
```

Foreign keys use restrictive deletion behavior for historical and catalogue
integrity. A product cannot be deleted while referenced by an order item, and
a category cannot be deleted while products still reference it.

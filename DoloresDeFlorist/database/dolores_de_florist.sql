CREATE DATABASE IF NOT EXISTS dolores_de_florist CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE dolores_de_florist;

CREATE TABLE IF NOT EXISTS flower_stock (            -- StockItem
  id                   BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name                 VARCHAR(255) NOT NULL,
  category             VARCHAR(255) NOT NULL,          -- Flower or Supply
  quantity             INT          NOT NULL,
  low_stock_threshold  INT          NOT NULL DEFAULT 10,
  unit                 VARCHAR(255) NOT NULL DEFAULT 'stems'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS calendar_orders (
  id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_name  VARCHAR(255) NOT NULL,
  arrangement    VARCHAR(255) NOT NULL,
  due_date       DATE         NOT NULL,
  status         VARCHAR(255) NOT NULL DEFAULT 'Scheduled'
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS owners (
  id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  username       VARCHAR(255) NOT NULL UNIQUE,
  password_hash  VARCHAR(255) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
  id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name           VARCHAR(255) NOT NULL,
  contact_no     VARCHAR(255),
  address        VARCHAR(255),
  username       VARCHAR(255) UNIQUE,                 
  password_hash  VARCHAR(255)
) ENGINE=InnoDB;


CREATE TABLE IF NOT EXISTS platforms (
  id         BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(255) NOT NULL,                   
  page_link  VARCHAR(255),
  owner_id   BIGINT       NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES owners (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inquiries (
  id                   BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  sender_name          VARCHAR(255) NOT NULL,
  message              TEXT         NOT NULL,
  received_at          DATETIME(6)  NOT NULL,
  status               VARCHAR(255) NOT NULL DEFAULT 'New',   
  platform_id          BIGINT       NOT NULL,
  customer_id          BIGINT       NULL,
  handled_by_owner_id  BIGINT       NULL,
  FOREIGN KEY (platform_id)         REFERENCES platforms (id),
  FOREIGN KEY (customer_id)         REFERENCES customers (id),
  FOREIGN KEY (handled_by_owner_id) REFERENCES owners (id),
  INDEX idx_inquiries_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS inquiry_messages (         
  id            BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  from_owner    BIT(1)      NOT NULL,
  message_text  TEXT        NOT NULL,
  sent_at       DATETIME(6) NOT NULL,
  inquiry_id    BIGINT      NOT NULL,
  FOREIGN KEY (inquiry_id) REFERENCES inquiries (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS orders (                    -- Order (table is named orders because ORDER is an SQL keyword)
  id                BIGINT         NOT NULL AUTO_INCREMENT PRIMARY KEY,
  source            VARCHAR(255)   NOT NULL,             -- Facebook, Instagram, Web, Walk-in, Other
  total_price       DECIMAL(10,2)  NOT NULL DEFAULT 0,
  due_date          DATE           NOT NULL,
  delivery_address  VARCHAR(255)   NOT NULL,
  status            VARCHAR(255)   NOT NULL DEFAULT 'Awaiting approval',
  tracking_code     VARCHAR(255)   NOT NULL UNIQUE,      -- e.g. DDF-1001, used by the order link
  created_at        DATETIME(6)    NOT NULL,
  customer_id       BIGINT         NULL,
  inquiry_id        BIGINT         NULL UNIQUE,          -- Inquiry becomes 0..1 Order
  FOREIGN KEY (customer_id) REFERENCES customers (id),
  FOREIGN KEY (inquiry_id)  REFERENCES inquiries (id),
  INDEX idx_orders_due_date (due_date),
  INDEX idx_orders_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_items (               -- OrderItem
  id           BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY,
  arrangement  VARCHAR(255)  NOT NULL,
  quantity     INT           NOT NULL DEFAULT 1,
  price        DECIMAL(10,2) NOT NULL DEFAULT 0,
  order_id     BIGINT        NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_item_stock_use (      -- OrderItem uses StockItem
  id             BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  quantity_used  INT    NOT NULL,
  order_item_id  BIGINT NOT NULL,
  stock_item_id  BIGINT NOT NULL,
  FOREIGN KEY (order_item_id) REFERENCES order_items (id) ON DELETE CASCADE,
  FOREIGN KEY (stock_item_id) REFERENCES flower_stock (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS status_logs (               -- StatusLog
  id          BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  status      VARCHAR(255) NOT NULL,
  changed_at  DATETIME(6)  NOT NULL,
  order_id    BIGINT       NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Flower stock (Class Diagram, Figure 2)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS stock_movements (           -- StockMovement
  id               BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  quantity_change  INT          NOT NULL,              -- positive restock, negative deduction
  reason           VARCHAR(255),
  moved_at         DATETIME(6)  NOT NULL,
  stock_item_id    BIGINT       NOT NULL,
  FOREIGN KEY (stock_item_id) REFERENCES flower_stock (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS low_stock_alerts (          -- LowStockAlert
  id             BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  created_at     DATETIME(6) NOT NULL,
  is_resolved    BIT(1)      NOT NULL DEFAULT 0,
  stock_item_id  BIGINT      NOT NULL,
  FOREIGN KEY (stock_item_id) REFERENCES flower_stock (id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Web orders, delivery and Order Received (Class Diagram, Figure 3)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS web_orders (                -- WebOrder
  id                BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  arrangement       VARCHAR(255) NOT NULL,
  quantity          INT          NOT NULL DEFAULT 1,
  due_date          DATE         NOT NULL,
  delivery_address  VARCHAR(255) NOT NULL,
  contact           VARCHAR(255),
  notes             TEXT,
  status            VARCHAR(255) NOT NULL DEFAULT 'Awaiting approval',   -- Awaiting approval, Accepted, Declined
  submitted_at      DATETIME(6)  NOT NULL,
  customer_id       BIGINT       NOT NULL,
  order_id          BIGINT       NULL UNIQUE,            -- WebOrder becomes 0..1 Order once accepted
  FOREIGN KEY (customer_id) REFERENCES customers (id),
  FOREIGN KEY (order_id)    REFERENCES orders (id),
  INDEX idx_web_orders_status (status)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS deliveries (                -- Delivery
  id             BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  dispatched_at  DATETIME(6)  NULL,
  delivered_at   DATETIME(6)  NULL,
  status         VARCHAR(255) NOT NULL DEFAULT 'Preparing',   -- Preparing, Out for delivery, Delivered
  order_id       BIGINT       NOT NULL UNIQUE,
  FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS order_confirmations (       -- OrderConfirmation (customer pressed Order Received)
  id           BIGINT      NOT NULL AUTO_INCREMENT PRIMARY KEY,
  received_at  DATETIME(6) NOT NULL,
  order_id     BIGINT      NOT NULL UNIQUE,
  FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (             -- Notification
  id               BIGINT       NOT NULL AUTO_INCREMENT PRIMARY KEY,
  recipient        VARCHAR(255) NOT NULL,
  message          VARCHAR(255) NOT NULL,
  sent_at          DATETIME(6)  NOT NULL,
  is_read          BIT(1)       NOT NULL DEFAULT 0,
  delivery_id      BIGINT       NULL,
  confirmation_id  BIGINT       NULL,
  web_order_id     BIGINT       NULL,
  FOREIGN KEY (delivery_id)     REFERENCES deliveries (id) ON DELETE SET NULL,
  FOREIGN KEY (confirmation_id) REFERENCES order_confirmations (id) ON DELETE SET NULL,
  FOREIGN KEY (web_order_id)    REFERENCES web_orders (id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Arrangement catalog (used by the order form and stock deduction)
-- ---------------------------------------------------------------
CREATE TABLE IF NOT EXISTS arrangements (
  id     BIGINT        NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name   VARCHAR(255)  NOT NULL UNIQUE,
  price  DECIMAL(10,2) NOT NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS arrangement_stock_use (     -- what one arrangement takes from stock
  id              BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  quantity        INT    NOT NULL,
  arrangement_id  BIGINT NOT NULL,
  stock_item_id   BIGINT NOT NULL,
  FOREIGN KEY (arrangement_id) REFERENCES arrangements (id) ON DELETE CASCADE,
  FOREIGN KEY (stock_item_id)  REFERENCES flower_stock (id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------
-- Views for OrderCalendar / CalendarDay and low stock
-- (the class diagram's CalendarDay is calculated, so it is a view and not a table)
-- ---------------------------------------------------------------
CREATE OR REPLACE VIEW v_calendar_day AS
  SELECT due_date AS date, COUNT(*) AS orders_due
  FROM orders
  WHERE status NOT IN ('Cancelled', 'Declined')
  GROUP BY due_date;

CREATE OR REPLACE VIEW v_low_stock AS
  SELECT id, name, category, quantity, low_stock_threshold, unit
  FROM flower_stock
  WHERE quantity <= low_stock_threshold;

-- ---------------------------------------------------------------
-- Starting data (only inserted when the table is empty)
-- ---------------------------------------------------------------
INSERT INTO flower_stock (name, category, quantity, low_stock_threshold, unit)
  SELECT * FROM (
    SELECT 'Roses' AS name, 'Flower' AS category, 30 AS quantity, 10 AS low_stock_threshold, 'stems' AS unit UNION ALL
    SELECT 'Hydrangea', 'Flower', 5, 4, 'stems' UNION ALL
    SELECT 'Baby''s breath', 'Flower', 20, 6, 'bunches' UNION ALL
    SELECT 'Wrapping paper', 'Supply', 8, 10, 'sheets'
  ) AS seed
  WHERE NOT EXISTS (SELECT 1 FROM flower_stock);

INSERT INTO arrangements (name, price)
  SELECT * FROM (
    SELECT 'Cream Rose Bouquet' AS name, 1800.00 AS price UNION ALL
    SELECT 'Garden Hat Box', 2200.00 UNION ALL
    SELECT 'Baby''s Breath Bundle', 1200.00 UNION ALL
    SELECT 'Hydrangea Gift Basket', 2800.00
  ) AS seed
  WHERE NOT EXISTS (SELECT 1 FROM arrangements);

INSERT INTO arrangement_stock_use (arrangement_id, stock_item_id, quantity)
  SELECT a.id, s.id, u.qty FROM (
    SELECT 'Cream Rose Bouquet' AS arr, 'Roses' AS item, 12 AS qty UNION ALL
    SELECT 'Garden Hat Box', 'Roses', 8 UNION ALL
    SELECT 'Garden Hat Box', 'Hydrangea', 3 UNION ALL
    SELECT 'Baby''s Breath Bundle', 'Baby''s breath', 6 UNION ALL
    SELECT 'Hydrangea Gift Basket', 'Hydrangea', 6 UNION ALL
    SELECT 'Hydrangea Gift Basket', 'Roses', 4
  ) AS u
  JOIN arrangements a ON a.name = u.arr
  JOIN flower_stock s ON s.name = u.item
  WHERE NOT EXISTS (SELECT 1 FROM arrangement_stock_use);

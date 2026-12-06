package com.doloresdeflorist.app.model;

import jakarta.persistence.*;

@Entity
@Table(name = "order_item_stock_use")
public class OrderItemStockUse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "quantity_used", nullable = false)
    private int quantityUsed;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_item_id", nullable = false)
    private OrderItem orderItem;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "stock_item_id", nullable = false)
    private FlowerStock stockItem;

    public OrderItemStockUse() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public int getQuantityUsed() { return quantityUsed; }
    public void setQuantityUsed(int quantityUsed) { this.quantityUsed = quantityUsed; }

    public OrderItem getOrderItem() { return orderItem; }
    public void setOrderItem(OrderItem orderItem) { this.orderItem = orderItem; }

    public FlowerStock getStockItem() { return stockItem; }
    public void setStockItem(FlowerStock stockItem) { this.stockItem = stockItem; }
}

package com.doloresdeflorist.app.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_movements")
public class StockMovement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "quantity_change", nullable = false)
    private int quantityChange;

    private String reason;

    @Column(name = "moved_at", nullable = false)
    private LocalDateTime movedAt = LocalDateTime.now();

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "stock_item_id", nullable = false)
    private FlowerStock stockItem;

    public StockMovement() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public int getQuantityChange() { return quantityChange; }
    public void setQuantityChange(int quantityChange) { this.quantityChange = quantityChange; }

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }

    public LocalDateTime getMovedAt() { return movedAt; }
    public void setMovedAt(LocalDateTime movedAt) { this.movedAt = movedAt; }

    public FlowerStock getStockItem() { return stockItem; }
    public void setStockItem(FlowerStock stockItem) { this.stockItem = stockItem; }
}

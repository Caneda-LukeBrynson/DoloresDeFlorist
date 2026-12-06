package com.doloresdeflorist.app.model;

import jakarta.persistence.*;

@Entity
@Table(name = "arrangement_stock_use")
public class ArrangementStockUse {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private int quantity;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "arrangement_id", nullable = false)
    private Arrangement arrangement;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "stock_item_id", nullable = false)
    private FlowerStock stockItem;

    public ArrangementStockUse() {
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public Arrangement getArrangement() { return arrangement; }
    public void setArrangement(Arrangement arrangement) { this.arrangement = arrangement; }

    public FlowerStock getStockItem() { return stockItem; }
    public void setStockItem(FlowerStock stockItem) { this.stockItem = stockItem; }
}

package com.doloresdeflorist.app.model;

import jakarta.persistence.*;

@Entity
@Table(name = "flower_stock")
public class FlowerStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String category; // e.g., "Flower" or "Supply"

    @Column(nullable = false)
    private int quantity;

    @Column(nullable = false)
    private int lowStockThreshold = 10;

    @Column(nullable = false)
    private String unit = "stems";

    public FlowerStock() {
    }

    public FlowerStock(String name, String category, int quantity, int lowStockThreshold, String unit) {
        this.name = name;
        this.category = category;
        this.quantity = quantity;
        this.lowStockThreshold = lowStockThreshold;
        this.unit = unit;
    }

    public boolean isLowStock() {
        return this.quantity <= this.lowStockThreshold;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public int getQuantity() { return quantity; }
    public void setQuantity(int quantity) { this.quantity = quantity; }

    public int getLowStockThreshold() { return lowStockThreshold; }
    public void setLowStockThreshold(int lowStockThreshold) { this.lowStockThreshold = lowStockThreshold; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
}
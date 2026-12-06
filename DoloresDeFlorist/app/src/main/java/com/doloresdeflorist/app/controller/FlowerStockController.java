package com.doloresdeflorist.app.controller;

import com.doloresdeflorist.app.model.FlowerStock;
import com.doloresdeflorist.app.repository.FlowerStockRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/stock")
public class FlowerStockController {

    private final FlowerStockRepository stockRepository;

    public FlowerStockController(FlowerStockRepository stockRepository) {
        this.stockRepository = stockRepository;
    }

    // Get all stock items
    @GetMapping
    public List<FlowerStock> getAllStock() {
        return stockRepository.findAll();
    }

    // Get only low-stock items
    @GetMapping("/low")
    public List<FlowerStock> getLowStock() {
        return stockRepository.findAll().stream()
                .filter(FlowerStock::isLowStock)
                .toList();
    }

    // Add a new flower or supply item
    @PostMapping
    public FlowerStock addStockItem(@RequestBody FlowerStock item) {
        return stockRepository.save(item);
    }

    // Adjust stock quantity (positive to restock, negative to deduct)
    @PatchMapping("/{id}/adjust")
    public ResponseEntity<FlowerStock> adjustQuantity(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        return stockRepository.findById(id).map(item -> {
            int delta = body.getOrDefault("delta", 0);
            int updatedQty = Math.max(0, item.getQuantity() + delta);
            item.setQuantity(updatedQty);
            return ResponseEntity.ok(stockRepository.save(item));
        }).orElse(ResponseEntity.notFound().build());
    }

    // Update full item details
    @PutMapping("/{id}")
    public ResponseEntity<FlowerStock> updateStockItem(@PathVariable Long id, @RequestBody FlowerStock updated) {
        return stockRepository.findById(id).map(item -> {
            item.setName(updated.getName());
            item.setCategory(updated.getCategory());
            item.setQuantity(Math.max(0, updated.getQuantity()));
            item.setLowStockThreshold(Math.max(0, updated.getLowStockThreshold()));
            item.setUnit(updated.getUnit());
            return ResponseEntity.ok(stockRepository.save(item));
        }).orElse(ResponseEntity.notFound().build());
    }
}
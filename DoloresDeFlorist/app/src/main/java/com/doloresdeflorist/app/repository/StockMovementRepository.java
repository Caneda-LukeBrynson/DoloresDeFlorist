package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.StockMovement;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StockMovementRepository extends JpaRepository<StockMovement, Long> {
    List<StockMovement> findByStockItemIdOrderByMovedAtDesc(Long stockItemId);
}

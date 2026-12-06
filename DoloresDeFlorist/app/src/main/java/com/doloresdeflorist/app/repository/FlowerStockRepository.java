package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.FlowerStock;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FlowerStockRepository extends JpaRepository<FlowerStock, Long> {
    List<FlowerStock> findByQuantityLessThanEqual(int threshold);
}
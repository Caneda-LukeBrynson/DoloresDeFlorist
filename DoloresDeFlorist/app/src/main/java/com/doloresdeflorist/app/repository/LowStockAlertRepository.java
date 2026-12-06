package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.LowStockAlert;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LowStockAlertRepository extends JpaRepository<LowStockAlert, Long> {
    List<LowStockAlert> findByResolvedFalse();
    Optional<LowStockAlert> findByStockItemIdAndResolvedFalse(Long stockItemId);
}

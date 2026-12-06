package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.OrderItemStockUse;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderItemStockUseRepository extends JpaRepository<OrderItemStockUse, Long> {
    List<OrderItemStockUse> findByOrderItemId(Long orderItemId);
}

package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.OrderConfirmation;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OrderConfirmationRepository extends JpaRepository<OrderConfirmation, Long> {
    Optional<OrderConfirmation> findByOrderId(Long orderId);
}

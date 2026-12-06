package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.WebOrder;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WebOrderRepository extends JpaRepository<WebOrder, Long> {
    List<WebOrder> findByStatus(String status);
    List<WebOrder> findByCustomerIdOrderBySubmittedAtDesc(Long customerId);
}

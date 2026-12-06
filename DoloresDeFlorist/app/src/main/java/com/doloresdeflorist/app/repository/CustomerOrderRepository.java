package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.CustomerOrder;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerOrderRepository extends JpaRepository<CustomerOrder, Long> {
    Optional<CustomerOrder> findByTrackingCode(String trackingCode);
    List<CustomerOrder> findByDueDate(LocalDate dueDate);
    List<CustomerOrder> findByDueDateBetween(LocalDate start, LocalDate end);
    List<CustomerOrder> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    long countByDueDateAndStatusNotIn(LocalDate dueDate, List<String> statuses);
}

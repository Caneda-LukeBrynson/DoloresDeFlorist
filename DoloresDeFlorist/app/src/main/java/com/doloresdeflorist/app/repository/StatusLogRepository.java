package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.StatusLog;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface StatusLogRepository extends JpaRepository<StatusLog, Long> {
    List<StatusLog> findByOrderIdOrderByChangedAtAsc(Long orderId);
}

package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.Notification;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByReadFalseOrderBySentAtDesc();
}

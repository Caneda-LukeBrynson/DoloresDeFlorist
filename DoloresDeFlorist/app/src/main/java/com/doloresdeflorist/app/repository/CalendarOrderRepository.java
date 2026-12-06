package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.CalendarOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface CalendarOrderRepository extends JpaRepository<CalendarOrder, Long> {
    List<CalendarOrder> findByDueDateBetween(LocalDate start, LocalDate end);
    List<CalendarOrder> findByDueDate(LocalDate dueDate);
}
package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.Inquiry;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InquiryRepository extends JpaRepository<Inquiry, Long> {
    List<Inquiry> findByStatus(String status);
    List<Inquiry> findAllByOrderByReceivedAtDesc();
}

package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.InquiryMessage;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface InquiryMessageRepository extends JpaRepository<InquiryMessage, Long> {
    List<InquiryMessage> findByInquiryIdOrderBySentAtAsc(Long inquiryId);
}

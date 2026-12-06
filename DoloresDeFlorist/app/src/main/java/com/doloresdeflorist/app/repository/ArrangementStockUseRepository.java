package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.ArrangementStockUse;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArrangementStockUseRepository extends JpaRepository<ArrangementStockUse, Long> {
    List<ArrangementStockUse> findByArrangementId(Long arrangementId);
}

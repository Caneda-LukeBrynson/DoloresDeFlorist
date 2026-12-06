package com.doloresdeflorist.app.repository;

import com.doloresdeflorist.app.model.Arrangement;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ArrangementRepository extends JpaRepository<Arrangement, Long> {
    Optional<Arrangement> findByName(String name);
}

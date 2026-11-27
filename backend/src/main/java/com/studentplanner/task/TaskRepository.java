package com.studentplanner.task;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findAllByOwnerEmailIgnoreCase(String email);
    Optional<Task> findByTaskIdAndOwnerEmailIgnoreCase(Long taskId, String email);
}
package com.studentplanner.task;

import com.studentplanner.user.User;
import com.studentplanner.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskService {
    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<Task> getAllTasks(String email) {
        return taskRepository.findAllByOwnerEmailIgnoreCase(email);
    }

    public Task getTaskById(Long id, String email) {
        return taskRepository.findByTaskIdAndOwnerEmailIgnoreCase(id, email).orElse(null);
    }

    public Task createTask(Task task, String email) {
        User owner = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalStateException("Authenticated account not found."));
        task.setTaskId(null);
        task.setOwner(owner);
        if (task.getStatus() == null || task.getStatus().isBlank()) task.setStatus("PENDING");
        if (task.getPriority() == null || task.getPriority().isBlank()) task.setPriority("LOW");
        return taskRepository.save(task);
    }

    @Transactional
    public Task updateTask(Long id, Task updatedTask, String email) {
        Task existingTask = getTaskById(id, email);
        if (existingTask == null) return null;

        existingTask.setTitle(updatedTask.getTitle());
        existingTask.setCourse(updatedTask.getCourse());
        existingTask.setTaskType(updatedTask.getTaskType());
        existingTask.setDeadline(updatedTask.getDeadline());
        existingTask.setEstimatedStudyHours(updatedTask.getEstimatedStudyHours());
        existingTask.setPriority(updatedTask.getPriority());
        existingTask.setStatus(updatedTask.getStatus());
        return taskRepository.save(existingTask);
    }

    public boolean deleteTask(Long id, String email) {
        Task task = getTaskById(id, email);
        if (task == null) return false;
        taskRepository.delete(task);
        return true;
    }
}
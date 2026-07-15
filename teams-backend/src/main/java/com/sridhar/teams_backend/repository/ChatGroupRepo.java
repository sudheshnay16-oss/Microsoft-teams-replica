package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.ChatGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ChatGroupRepo extends JpaRepository<ChatGroup, Long> {
    Optional<ChatGroup> findByGroupCode(String groupCode);
}

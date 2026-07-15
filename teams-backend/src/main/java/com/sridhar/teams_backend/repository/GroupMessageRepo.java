package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.GroupMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface GroupMessageRepo extends JpaRepository<GroupMessage, Long> {
    List<GroupMessage> findByGroupIdOrderByCreatedAtAsc(Long groupId);
    List<GroupMessage> findByGroupIdAndPinnedTrueOrderByCreatedAtDesc(Long groupId);
}

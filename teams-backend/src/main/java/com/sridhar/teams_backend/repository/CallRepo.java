package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.Call;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CallRepo extends JpaRepository<Call, Long> {
    Optional<Call> findByCallCode(String callCode);
    List<Call> findByCallerIdOrReceiverIdOrderByCreatedAtDesc(Long callerId, Long receiverId);
}

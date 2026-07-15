package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.Meeting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface MeetingRepo extends JpaRepository<Meeting, Long> {
    Optional<Meeting> findByMeetingCode(String meetingCode);
    List<Meeting> findByHostIdOrderByScheduledAtDesc(Long hostId);
    List<Meeting> findByScheduledAtBetweenOrderByScheduledAtAsc(LocalDateTime start, LocalDateTime end);
}

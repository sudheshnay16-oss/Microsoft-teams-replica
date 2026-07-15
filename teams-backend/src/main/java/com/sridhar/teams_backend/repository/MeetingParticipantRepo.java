package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.MeetingParticipant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MeetingParticipantRepo extends JpaRepository<MeetingParticipant, Long> {
    List<MeetingParticipant> findByMeetingId(Long meetingId);
    Optional<MeetingParticipant> findByMeetingIdAndUserId(Long meetingId, Long userId);
}

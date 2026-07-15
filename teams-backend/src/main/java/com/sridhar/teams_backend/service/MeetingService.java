package com.sridhar.teams_backend.service;

import com.sridhar.teams_backend.dto.request.MeetingRequest;
import com.sridhar.teams_backend.dto.response.MeetingParticipantResponse;
import com.sridhar.teams_backend.dto.response.MeetingResponse;
import jakarta.validation.Valid;

import java.util.List;

public interface MeetingService {
    MeetingResponse scheduleMeeting(@Valid MeetingRequest request);
    List<MeetingResponse> getAllMeetings();
    MeetingResponse getMeeting(String meetingCode);
    MeetingResponse updateMeeting(String meetingCode, @Valid MeetingRequest request);
    MeetingResponse startMeeting(String meetingCode);
    MeetingResponse endMeeting(String meetingCode);
    MeetingResponse cancelMeeting(String meetingCode);
    MeetingResponse toggleRecording(String meetingCode, boolean enabled);
    MeetingResponse setScreenShare(String meetingCode, Long userId);
    MeetingResponse stopScreenShare(String meetingCode);
    MeetingParticipantResponse joinMeeting(String meetingCode, Long userId);
    MeetingParticipantResponse leaveMeeting(String meetingCode, Long userId);
    MeetingParticipantResponse updateParticipant(String meetingCode, Long userId, Boolean muted, Boolean videoOn);
    List<MeetingParticipantResponse> getParticipants(String meetingCode);
}

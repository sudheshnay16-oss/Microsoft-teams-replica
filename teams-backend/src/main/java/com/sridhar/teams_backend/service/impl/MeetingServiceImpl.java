package com.sridhar.teams_backend.service.impl;

import com.sridhar.teams_backend.dto.request.MeetingRequest;
import com.sridhar.teams_backend.dto.response.MeetingParticipantResponse;
import com.sridhar.teams_backend.dto.response.MeetingResponse;
import com.sridhar.teams_backend.entity.*;
import com.sridhar.teams_backend.exception.ResourceNotFoundException;
import com.sridhar.teams_backend.repository.ChannelRepo;
import com.sridhar.teams_backend.repository.MeetingParticipantRepo;
import com.sridhar.teams_backend.repository.MeetingRepo;
import com.sridhar.teams_backend.repository.UserRepo;
import com.sridhar.teams_backend.service.MeetingService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class MeetingServiceImpl implements MeetingService {

    private final MeetingRepo meetingRepo;
    private final MeetingParticipantRepo participantRepo;
    private final UserRepo userRepo;
    private final ChannelRepo channelRepo;

    public MeetingServiceImpl(MeetingRepo meetingRepo,
                              MeetingParticipantRepo participantRepo,
                              UserRepo userRepo,
                              ChannelRepo channelRepo) {
        this.meetingRepo = meetingRepo;
        this.participantRepo = participantRepo;
        this.userRepo = userRepo;
        this.channelRepo = channelRepo;
    }

    @Override
    public MeetingResponse scheduleMeeting(MeetingRequest request) {
        Users host = findUser(request.getHostId());

        Channel channel = null;
        if (request.getChannelCode() != null && !request.getChannelCode().isBlank()) {
            channel = channelRepo.findByChannelCode(request.getChannelCode())
                    .orElseThrow(() -> new ResourceNotFoundException("Channel not found"));
        }

        Meeting meeting = Meeting.builder()
                .meetingCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .title(request.getTitle())
                .description(request.getDescription())
                .host(host)
                .channel(channel)
                .scheduledAt(request.getScheduledAt())
                .durationMinutes(request.getDurationMinutes())
                .status(MeetingStatus.SCHEDULED)
                .recordingEnabled(false)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public List<MeetingResponse> getAllMeetings() {
        return meetingRepo.findAll().stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public MeetingResponse getMeeting(String meetingCode) {
        return mapToResponse(findMeeting(meetingCode));
    }

    @Override
    public MeetingResponse updateMeeting(String meetingCode, MeetingRequest request) {
        Meeting meeting = findMeeting(meetingCode);
        meeting.setTitle(request.getTitle());
        meeting.setDescription(request.getDescription());
        meeting.setScheduledAt(request.getScheduledAt());
        meeting.setDurationMinutes(request.getDurationMinutes());
        meeting.setUpdatedAt(LocalDateTime.now());
        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public MeetingResponse startMeeting(String meetingCode) {
        Meeting meeting = findMeeting(meetingCode);
        meeting.setStatus(MeetingStatus.ONGOING);
        meeting.setStartedAt(LocalDateTime.now());
        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public MeetingResponse endMeeting(String meetingCode) {
        Meeting meeting = findMeeting(meetingCode);
        meeting.setStatus(MeetingStatus.ENDED);
        meeting.setEndedAt(LocalDateTime.now());
        meeting.setScreenSharingBy(null);
        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public MeetingResponse cancelMeeting(String meetingCode) {
        Meeting meeting = findMeeting(meetingCode);
        meeting.setStatus(MeetingStatus.CANCELLED);
        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public MeetingResponse toggleRecording(String meetingCode, boolean enabled) {
        Meeting meeting = findMeeting(meetingCode);
        meeting.setRecordingEnabled(enabled);
        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public MeetingResponse setScreenShare(String meetingCode, Long userId) {
        Meeting meeting = findMeeting(meetingCode);
        meeting.setScreenSharingBy(findUser(userId));
        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public MeetingResponse stopScreenShare(String meetingCode) {
        Meeting meeting = findMeeting(meetingCode);
        meeting.setScreenSharingBy(null);
        return mapToResponse(meetingRepo.save(meeting));
    }

    @Override
    public MeetingParticipantResponse joinMeeting(String meetingCode, Long userId) {
        Meeting meeting = findMeeting(meetingCode);
        Users user = findUser(userId);

        MeetingParticipant participant = participantRepo
                .findByMeetingIdAndUserId(meeting.getId(), user.getId())
                .orElse(MeetingParticipant.builder()
                        .meeting(meeting)
                        .user(user)
                        .muted(false)
                        .videoOn(true)
                        .build());

        participant.setJoinedAt(LocalDateTime.now());
        participant.setLeftAt(null);

        return mapToParticipantResponse(participantRepo.save(participant));
    }

    @Override
    public MeetingParticipantResponse leaveMeeting(String meetingCode, Long userId) {
        MeetingParticipant participant = findParticipant(meetingCode, userId);
        participant.setLeftAt(LocalDateTime.now());
        return mapToParticipantResponse(participantRepo.save(participant));
    }

    @Override
    public MeetingParticipantResponse updateParticipant(String meetingCode, Long userId,
                                                        Boolean muted, Boolean videoOn) {
        MeetingParticipant participant = findParticipant(meetingCode, userId);
        if (muted != null) participant.setMuted(muted);
        if (videoOn != null) participant.setVideoOn(videoOn);
        return mapToParticipantResponse(participantRepo.save(participant));
    }

    @Override
    public List<MeetingParticipantResponse> getParticipants(String meetingCode) {
        Meeting meeting = findMeeting(meetingCode);
        return participantRepo.findByMeetingId(meeting.getId()).stream()
                .map(this::mapToParticipantResponse)
                .toList();
    }

    private Meeting findMeeting(String meetingCode) {
        return meetingRepo.findByMeetingCode(meetingCode)
                .orElseThrow(() -> new ResourceNotFoundException("Meeting not found"));
    }

    private MeetingParticipant findParticipant(String meetingCode, Long userId) {
        Meeting meeting = findMeeting(meetingCode);
        return participantRepo.findByMeetingIdAndUserId(meeting.getId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Participant not found in this meeting"));
    }

    private Users findUser(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private MeetingResponse mapToResponse(Meeting meeting) {
        return MeetingResponse.builder()
                .id(meeting.getId())
                .meetingCode(meeting.getMeetingCode())
                .title(meeting.getTitle())
                .description(meeting.getDescription())
                .hostId(meeting.getHost().getId())
                .hostName(meeting.getHost().getFirstName() + " " + meeting.getHost().getLastName())
                .channelCode(meeting.getChannel() == null ? null : meeting.getChannel().getChannelCode())
                .scheduledAt(meeting.getScheduledAt())
                .durationMinutes(meeting.getDurationMinutes())
                .status(meeting.getStatus().name())
                .recordingEnabled(meeting.getRecordingEnabled())
                .screenSharingByName(meeting.getScreenSharingBy() == null ? null
                        : meeting.getScreenSharingBy().getFirstName() + " " + meeting.getScreenSharingBy().getLastName())
                .startedAt(meeting.getStartedAt())
                .endedAt(meeting.getEndedAt())
                .build();
    }

    private MeetingParticipantResponse mapToParticipantResponse(MeetingParticipant participant) {
        return MeetingParticipantResponse.builder()
                .id(participant.getId())
                .userId(participant.getUser().getId())
                .userName(participant.getUser().getFirstName() + " " + participant.getUser().getLastName())
                .muted(participant.getMuted())
                .videoOn(participant.getVideoOn())
                .joinedAt(participant.getJoinedAt())
                .leftAt(participant.getLeftAt())
                .build();
    }
}

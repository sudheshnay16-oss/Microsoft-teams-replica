package com.sridhar.teams_backend.controller;

import com.sridhar.teams_backend.dto.request.MeetingRequest;
import com.sridhar.teams_backend.dto.response.MeetingParticipantResponse;
import com.sridhar.teams_backend.dto.response.MeetingResponse;
import com.sridhar.teams_backend.service.MeetingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/meetings")
@CrossOrigin("http://localhost:5173")
public class MeetingController {

    private final MeetingService meetingService;

    public MeetingController(MeetingService meetingService) {
        this.meetingService = meetingService;
    }

    @PostMapping
    public ResponseEntity<MeetingResponse> scheduleMeeting(@Valid @RequestBody MeetingRequest request) {
        return new ResponseEntity<>(meetingService.scheduleMeeting(request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<MeetingResponse>> getAllMeetings() {
        return ResponseEntity.ok(meetingService.getAllMeetings());
    }

    @GetMapping("/{meetingCode}")
    public ResponseEntity<MeetingResponse> getMeeting(@PathVariable String meetingCode) {
        return ResponseEntity.ok(meetingService.getMeeting(meetingCode));
    }

    @PutMapping("/{meetingCode}")
    public ResponseEntity<MeetingResponse> updateMeeting(@PathVariable String meetingCode,
                                                         @RequestBody MeetingRequest request) {
        return ResponseEntity.ok(meetingService.updateMeeting(meetingCode, request));
    }

    @PutMapping("/{meetingCode}/start")
    public ResponseEntity<MeetingResponse> startMeeting(@PathVariable String meetingCode) {
        return ResponseEntity.ok(meetingService.startMeeting(meetingCode));
    }

    @PutMapping("/{meetingCode}/end")
    public ResponseEntity<MeetingResponse> endMeeting(@PathVariable String meetingCode) {
        return ResponseEntity.ok(meetingService.endMeeting(meetingCode));
    }

    @PutMapping("/{meetingCode}/cancel")
    public ResponseEntity<MeetingResponse> cancelMeeting(@PathVariable String meetingCode) {
        return ResponseEntity.ok(meetingService.cancelMeeting(meetingCode));
    }

    @PutMapping("/{meetingCode}/recording")
    public ResponseEntity<MeetingResponse> toggleRecording(@PathVariable String meetingCode,
                                                           @RequestParam boolean enabled) {
        return ResponseEntity.ok(meetingService.toggleRecording(meetingCode, enabled));
    }

    @PutMapping("/{meetingCode}/screen-share/{userId}")
    public ResponseEntity<MeetingResponse> setScreenShare(@PathVariable String meetingCode,
                                                          @PathVariable Long userId) {
        return ResponseEntity.ok(meetingService.setScreenShare(meetingCode, userId));
    }

    @PutMapping("/{meetingCode}/screen-share/stop")
    public ResponseEntity<MeetingResponse> stopScreenShare(@PathVariable String meetingCode) {
        return ResponseEntity.ok(meetingService.stopScreenShare(meetingCode));
    }

    @PostMapping("/{meetingCode}/join/{userId}")
    public ResponseEntity<MeetingParticipantResponse> joinMeeting(@PathVariable String meetingCode,
                                                                  @PathVariable Long userId) {
        return ResponseEntity.ok(meetingService.joinMeeting(meetingCode, userId));
    }

    @PutMapping("/{meetingCode}/leave/{userId}")
    public ResponseEntity<MeetingParticipantResponse> leaveMeeting(@PathVariable String meetingCode,
                                                                   @PathVariable Long userId) {
        return ResponseEntity.ok(meetingService.leaveMeeting(meetingCode, userId));
    }

    @PutMapping("/{meetingCode}/participants/{userId}")
    public ResponseEntity<MeetingParticipantResponse> updateParticipant(@PathVariable String meetingCode,
                                                                        @PathVariable Long userId,
                                                                        @RequestParam(required = false) Boolean muted,
                                                                        @RequestParam(required = false) Boolean videoOn) {
        return ResponseEntity.ok(meetingService.updateParticipant(meetingCode, userId, muted, videoOn));
    }

    @GetMapping("/{meetingCode}/participants")
    public ResponseEntity<List<MeetingParticipantResponse>> getParticipants(@PathVariable String meetingCode) {
        return ResponseEntity.ok(meetingService.getParticipants(meetingCode));
    }
}

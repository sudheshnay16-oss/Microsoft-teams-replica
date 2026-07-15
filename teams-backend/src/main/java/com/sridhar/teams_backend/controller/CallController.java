package com.sridhar.teams_backend.controller;

import com.sridhar.teams_backend.dto.request.CallRequest;
import com.sridhar.teams_backend.dto.response.CallResponse;
import com.sridhar.teams_backend.service.CallService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/calls")
@CrossOrigin("http://localhost:5173")
public class CallController {

    private final CallService callService;

    public CallController(CallService callService) {
        this.callService = callService;
    }

    @PostMapping("/start")
    public ResponseEntity<CallResponse> startCall(@Valid @RequestBody CallRequest request) {
        return new ResponseEntity<>(callService.startCall(request), HttpStatus.CREATED);
    }

    @PutMapping("/{callCode}/answer")
    public ResponseEntity<CallResponse> answerCall(@PathVariable String callCode) {
        return ResponseEntity.ok(callService.answerCall(callCode));
    }

    @PutMapping("/{callCode}/end")
    public ResponseEntity<CallResponse> endCall(@PathVariable String callCode) {
        return ResponseEntity.ok(callService.endCall(callCode));
    }

    @PutMapping("/{callCode}/hold")
    public ResponseEntity<CallResponse> holdCall(@PathVariable String callCode) {
        return ResponseEntity.ok(callService.holdCall(callCode));
    }

    @PutMapping("/{callCode}/resume")
    public ResponseEntity<CallResponse> resumeCall(@PathVariable String callCode) {
        return ResponseEntity.ok(callService.resumeCall(callCode));
    }

    @PutMapping("/{callCode}/mute")
    public ResponseEntity<CallResponse> muteCall(@PathVariable String callCode,
                                                 @RequestParam Long userId,
                                                 @RequestParam boolean muted) {
        return ResponseEntity.ok(callService.muteCall(callCode, userId, muted));
    }

    @PutMapping("/{callCode}/transfer/{newReceiverId}")
    public ResponseEntity<CallResponse> transferCall(@PathVariable String callCode,
                                                     @PathVariable Long newReceiverId) {
        return ResponseEntity.ok(callService.transferCall(callCode, newReceiverId));
    }

    @GetMapping("/history/{userId}")
    public ResponseEntity<List<CallResponse>> getCallHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(callService.getCallHistory(userId));
    }

    @GetMapping("/{callCode}")
    public ResponseEntity<CallResponse> getCall(@PathVariable String callCode) {
        return ResponseEntity.ok(callService.getCall(callCode));
    }
}

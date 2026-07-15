package com.sridhar.teams_backend.service;

import com.sridhar.teams_backend.dto.request.CallRequest;
import com.sridhar.teams_backend.dto.response.CallResponse;
import jakarta.validation.Valid;

import java.util.List;

public interface CallService {
    CallResponse startCall(@Valid CallRequest request);
    CallResponse answerCall(String callCode);
    CallResponse endCall(String callCode);
    CallResponse holdCall(String callCode);
    CallResponse resumeCall(String callCode);
    CallResponse muteCall(String callCode, Long userId, boolean muted);
    CallResponse transferCall(String callCode, Long newReceiverId);
    List<CallResponse> getCallHistory(Long userId);
    CallResponse getCall(String callCode);
}

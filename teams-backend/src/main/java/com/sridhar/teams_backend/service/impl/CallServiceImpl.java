package com.sridhar.teams_backend.service.impl;

import com.sridhar.teams_backend.dto.request.CallRequest;
import com.sridhar.teams_backend.dto.response.CallResponse;
import com.sridhar.teams_backend.entity.Call;
import com.sridhar.teams_backend.entity.CallStatus;
import com.sridhar.teams_backend.entity.CallType;
import com.sridhar.teams_backend.entity.Users;
import com.sridhar.teams_backend.exception.ResourceNotFoundException;
import com.sridhar.teams_backend.repository.CallRepo;
import com.sridhar.teams_backend.repository.UserRepo;
import com.sridhar.teams_backend.service.CallService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class CallServiceImpl implements CallService {

    private final CallRepo callRepo;
    private final UserRepo userRepo;

    public CallServiceImpl(CallRepo callRepo, UserRepo userRepo) {
        this.callRepo = callRepo;
        this.userRepo = userRepo;
    }

    @Override
    public CallResponse startCall(CallRequest request) {
        Users caller = findUser(request.getCallerId());
        Users receiver = findUser(request.getReceiverId());

        Call call = Call.builder()
                .callCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .caller(caller)
                .receiver(receiver)
                .type(CallType.valueOf(request.getType().toUpperCase()))
                .status(CallStatus.RINGING)
                .callerMuted(false)
                .receiverMuted(false)
                .createdAt(LocalDateTime.now())
                .build();

        return mapToResponse(callRepo.save(call));
    }

    @Override
    public CallResponse answerCall(String callCode) {
        Call call = findCall(callCode);
        call.setStatus(CallStatus.ONGOING);
        call.setStartedAt(LocalDateTime.now());
        return mapToResponse(callRepo.save(call));
    }

    @Override
    public CallResponse endCall(String callCode) {
        Call call = findCall(callCode);
        if (call.getStatus() == CallStatus.RINGING) {
            call.setStatus(CallStatus.MISSED);
        } else {
            call.setStatus(CallStatus.ENDED);
        }
        call.setEndedAt(LocalDateTime.now());
        return mapToResponse(callRepo.save(call));
    }

    @Override
    public CallResponse holdCall(String callCode) {
        Call call = findCall(callCode);
        call.setStatus(CallStatus.ON_HOLD);
        return mapToResponse(callRepo.save(call));
    }

    @Override
    public CallResponse resumeCall(String callCode) {
        Call call = findCall(callCode);
        call.setStatus(CallStatus.ONGOING);
        return mapToResponse(callRepo.save(call));
    }

    @Override
    public CallResponse muteCall(String callCode, Long userId, boolean muted) {
        Call call = findCall(callCode);
        if (call.getCaller().getId().equals(userId)) {
            call.setCallerMuted(muted);
        } else if (call.getReceiver().getId().equals(userId)) {
            call.setReceiverMuted(muted);
        } else {
            throw new ResourceNotFoundException("User is not part of this call");
        }
        return mapToResponse(callRepo.save(call));
    }

    @Override
    public CallResponse transferCall(String callCode, Long newReceiverId) {
        Call call = findCall(callCode);
        Users newReceiver = findUser(newReceiverId);
        call.setTransferredTo(newReceiver);
        call.setReceiver(newReceiver);
        call.setStatus(CallStatus.TRANSFERRED);
        return mapToResponse(callRepo.save(call));
    }

    @Override
    public List<CallResponse> getCallHistory(Long userId) {
        return callRepo.findByCallerIdOrReceiverIdOrderByCreatedAtDesc(userId, userId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public CallResponse getCall(String callCode) {
        return mapToResponse(findCall(callCode));
    }

    private Call findCall(String callCode) {
        return callRepo.findByCallCode(callCode)
                .orElseThrow(() -> new ResourceNotFoundException("Call not found"));
    }

    private Users findUser(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private CallResponse mapToResponse(Call call) {
        return CallResponse.builder()
                .id(call.getId())
                .callCode(call.getCallCode())
                .callerId(call.getCaller().getId())
                .callerName(call.getCaller().getFirstName() + " " + call.getCaller().getLastName())
                .receiverId(call.getReceiver().getId())
                .receiverName(call.getReceiver().getFirstName() + " " + call.getReceiver().getLastName())
                .type(call.getType().name())
                .status(call.getStatus().name())
                .callerMuted(call.getCallerMuted())
                .receiverMuted(call.getReceiverMuted())
                .transferredToName(call.getTransferredTo() == null ? null
                        : call.getTransferredTo().getFirstName() + " " + call.getTransferredTo().getLastName())
                .startedAt(call.getStartedAt())
                .endedAt(call.getEndedAt())
                .createdAt(call.getCreatedAt())
                .build();
    }
}

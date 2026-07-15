package com.sridhar.teams_backend.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.util.Map;

@Controller
public class SignalingController {

    private final SimpMessagingTemplate messagingTemplate;

    public SignalingController(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    // One-to-one call signaling: forwarded to the receiving user's topic
    @MessageMapping("/signal")
    public void signal(@Payload Map<String, Object> message) {
        String to = String.valueOf(message.get("to"));
        messagingTemplate.convertAndSend("/topic/signal/" + to, message);
    }

    // Meeting signaling: broadcast to everyone subscribed to the meeting topic
    @MessageMapping("/meeting-signal")
    public void meetingSignal(@Payload Map<String, Object> message) {
        String meetingCode = String.valueOf(message.get("meetingCode"));
        messagingTemplate.convertAndSend("/topic/meeting/" + meetingCode, message);
    }
}

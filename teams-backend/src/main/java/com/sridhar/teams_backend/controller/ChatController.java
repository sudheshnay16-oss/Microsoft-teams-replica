package com.sridhar.teams_backend.controller;

import com.sridhar.teams_backend.dto.request.DirectMessageRequest;
import com.sridhar.teams_backend.dto.response.DirectMessageResponse;
import com.sridhar.teams_backend.dto.response.UserResponse;
import com.sridhar.teams_backend.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin("http://localhost:5173")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/send")
    public ResponseEntity<DirectMessageResponse> sendMessage(@Valid @RequestBody DirectMessageRequest request) {
        return new ResponseEntity<>(chatService.sendMessage(request), HttpStatus.CREATED);
    }

    @GetMapping("/conversation/{userId}/{partnerId}")
    public ResponseEntity<List<DirectMessageResponse>> getConversation(@PathVariable Long userId,
                                                                       @PathVariable Long partnerId) {
        return ResponseEntity.ok(chatService.getConversation(userId, partnerId));
    }

    @GetMapping("/partners/{userId}")
    public ResponseEntity<List<UserResponse>> getChatPartners(@PathVariable Long userId) {
        return ResponseEntity.ok(chatService.getChatPartners(userId));
    }

    @PutMapping("/read/{userId}/{partnerId}")
    public ResponseEntity<String> markRead(@PathVariable Long userId, @PathVariable Long partnerId) {
        chatService.markRead(userId, partnerId);
        return ResponseEntity.ok("Messages marked as read");
    }
}

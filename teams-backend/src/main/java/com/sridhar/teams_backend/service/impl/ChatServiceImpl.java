package com.sridhar.teams_backend.service.impl;

import com.sridhar.teams_backend.dto.request.DirectMessageRequest;
import com.sridhar.teams_backend.dto.response.DirectMessageResponse;
import com.sridhar.teams_backend.dto.response.UserResponse;
import com.sridhar.teams_backend.entity.DirectMessage;
import com.sridhar.teams_backend.entity.Users;
import com.sridhar.teams_backend.exception.ResourceNotFoundException;
import com.sridhar.teams_backend.repository.DirectMessageRepo;
import com.sridhar.teams_backend.repository.UserRepo;
import com.sridhar.teams_backend.service.ChatService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

@Service
public class ChatServiceImpl implements ChatService {

    private final DirectMessageRepo messageRepo;
    private final UserRepo userRepo;
    private final SimpMessagingTemplate messagingTemplate;

    public ChatServiceImpl(DirectMessageRepo messageRepo,
                           UserRepo userRepo,
                           SimpMessagingTemplate messagingTemplate) {
        this.messageRepo = messageRepo;
        this.userRepo = userRepo;
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public DirectMessageResponse sendMessage(DirectMessageRequest request) {

        Users sender = findUser(request.getSenderId());
        Users receiver = findUser(request.getReceiverId());

        DirectMessage message = DirectMessage.builder()
                .sender(sender)
                .receiver(receiver)
                .content(request.getContent())
                .createdAt(LocalDateTime.now())
                .build();

        DirectMessageResponse response = mapToResponse(messageRepo.save(message));

        // Live push to the receiver
        messagingTemplate.convertAndSend("/topic/chat/" + receiver.getId(), response);

        return response;
    }

    @Override
    public List<DirectMessageResponse> getConversation(Long userId, Long partnerId) {
        return messageRepo.findConversation(userId, partnerId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<UserResponse> getChatPartners(Long userId) {

        List<DirectMessage> all = messageRepo.findBySenderIdOrReceiverId(userId, userId);

        Set<Long> partnerIds = new LinkedHashSet<>();
        for (DirectMessage message : all) {
            if (!message.getSender().getId().equals(userId)) partnerIds.add(message.getSender().getId());
            if (!message.getReceiver().getId().equals(userId)) partnerIds.add(message.getReceiver().getId());
        }

        List<UserResponse> partners = new ArrayList<>();
        for (Long id : partnerIds) {
            partners.add(mapToUserResponse(findUser(id)));
        }
        return partners;
    }

    @Override
    public void markRead(Long userId, Long partnerId) {
        List<DirectMessage> unread = messageRepo.findUnread(partnerId, userId);
        for (DirectMessage message : unread) {
            message.setReadAt(LocalDateTime.now());
        }
        messageRepo.saveAll(unread);
    }

    private Users findUser(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private DirectMessageResponse mapToResponse(DirectMessage message) {
        return DirectMessageResponse.builder()
                .id(message.getId())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFirstName() + " " + message.getSender().getLastName())
                .receiverId(message.getReceiver().getId())
                .receiverName(message.getReceiver().getFirstName() + " " + message.getReceiver().getLastName())
                .content(message.getContent())
                .readAt(message.getReadAt())
                .createdAt(message.getCreatedAt())
                .build();
    }

    private UserResponse mapToUserResponse(Users user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setFirstName(user.getFirstName());
        response.setLastName(user.getLastName());
        response.setEmail(user.getEmail());
        response.setPhoneNumber(user.getPhoneNumber());
        response.setDepartment(user.getDepartment());
        response.setJobTitle(user.getJobTitle());
        response.setRole(user.getRole().getName());
        return response;
    }
}

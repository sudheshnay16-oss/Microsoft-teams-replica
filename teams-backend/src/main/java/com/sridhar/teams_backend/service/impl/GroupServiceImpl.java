package com.sridhar.teams_backend.service.impl;

import com.sridhar.teams_backend.dto.request.GroupMessageRequest;
import com.sridhar.teams_backend.dto.request.GroupRequest;
import com.sridhar.teams_backend.dto.response.GroupMemberResponse;
import com.sridhar.teams_backend.dto.response.GroupMessageResponse;
import com.sridhar.teams_backend.dto.response.GroupResponse;
import com.sridhar.teams_backend.entity.ChatGroup;
import com.sridhar.teams_backend.entity.GroupMember;
import com.sridhar.teams_backend.entity.GroupMessage;
import com.sridhar.teams_backend.entity.Users;
import com.sridhar.teams_backend.exception.ResourceNotFoundException;
import com.sridhar.teams_backend.repository.ChatGroupRepo;
import com.sridhar.teams_backend.repository.GroupMemberRepo;
import com.sridhar.teams_backend.repository.GroupMessageRepo;
import com.sridhar.teams_backend.repository.UserRepo;
import com.sridhar.teams_backend.service.GroupService;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class GroupServiceImpl implements GroupService {

    private final ChatGroupRepo groupRepo;
    private final GroupMemberRepo memberRepo;
    private final GroupMessageRepo messageRepo;
    private final UserRepo userRepo;
    private final SimpMessagingTemplate messagingTemplate;

    public GroupServiceImpl(ChatGroupRepo groupRepo,
                            GroupMemberRepo memberRepo,
                            GroupMessageRepo messageRepo,
                            UserRepo userRepo,
                            SimpMessagingTemplate messagingTemplate) {
        this.groupRepo = groupRepo;
        this.memberRepo = memberRepo;
        this.messageRepo = messageRepo;
        this.userRepo = userRepo;
        this.messagingTemplate = messagingTemplate;
    }

    @Override
    public GroupResponse createGroup(GroupRequest request) {

        Users creator = findUser(request.getCreatedById());

        ChatGroup group = ChatGroup.builder()
                .groupName(request.getGroupName())
                .groupCode(UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .description(request.getDescription())
                .createdBy(creator)
                .createdAt(LocalDateTime.now())
                .build();

        ChatGroup saved = groupRepo.save(group);

        // Creator automatically becomes the group admin
        GroupMember member = GroupMember.builder()
                .group(saved)
                .user(creator)
                .admin(true)
                .joinedAt(LocalDateTime.now())
                .build();
        memberRepo.save(member);

        return mapToResponse(saved);
    }

    @Override
    public List<GroupResponse> getMyGroups(Long userId) {
        return memberRepo.findByUserId(userId).stream()
                .map(member -> mapToResponse(member.getGroup()))
                .toList();
    }

    @Override
    public GroupResponse getGroup(String groupCode) {
        return mapToResponse(findGroup(groupCode));
    }

    @Override
    public GroupMemberResponse addMember(String groupCode, Long userId, boolean admin) {

        ChatGroup group = findGroup(groupCode);
        Users user = findUser(userId);

        if (memberRepo.existsByGroupIdAndUserId(group.getId(), user.getId())) {
            throw new ResourceNotFoundException("User is already a member of this group");
        }

        GroupMember member = GroupMember.builder()
                .group(group)
                .user(user)
                .admin(admin)
                .joinedAt(LocalDateTime.now())
                .build();

        return mapToMemberResponse(memberRepo.save(member));
    }

    @Override
    public void removeMember(String groupCode, Long userId) {
        ChatGroup group = findGroup(groupCode);
        GroupMember member = memberRepo.findByGroupIdAndUserId(group.getId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found in this group"));
        memberRepo.delete(member);
    }

    @Override
    public List<GroupMemberResponse> getMembers(String groupCode) {
        ChatGroup group = findGroup(groupCode);
        return memberRepo.findByGroupId(group.getId()).stream()
                .map(this::mapToMemberResponse)
                .toList();
    }

    @Override
    public GroupMessageResponse sendMessage(String groupCode, GroupMessageRequest request) {

        ChatGroup group = findGroup(groupCode);
        Users sender = findUser(request.getSenderId());

        if (!memberRepo.existsByGroupIdAndUserId(group.getId(), sender.getId())) {
            throw new ResourceNotFoundException("Only group members can send messages");
        }

        GroupMessage message = GroupMessage.builder()
                .group(group)
                .sender(sender)
                .content(request.getContent())
                .pinned(false)
                .createdAt(LocalDateTime.now())
                .build();

        GroupMessageResponse response = mapToMessageResponse(messageRepo.save(message));

        // Live push to everyone viewing this group
        messagingTemplate.convertAndSend("/topic/group-chat/" + groupCode, response);

        return response;
    }

    @Override
    public List<GroupMessageResponse> getMessages(String groupCode) {
        ChatGroup group = findGroup(groupCode);
        return messageRepo.findByGroupIdOrderByCreatedAtAsc(group.getId()).stream()
                .map(this::mapToMessageResponse)
                .toList();
    }

    @Override
    public List<GroupMessageResponse> getPinnedMessages(String groupCode) {
        ChatGroup group = findGroup(groupCode);
        return messageRepo.findByGroupIdAndPinnedTrueOrderByCreatedAtDesc(group.getId()).stream()
                .map(this::mapToMessageResponse)
                .toList();
    }

    @Override
    public GroupMessageResponse pinMessage(Long messageId, boolean pinned) {
        GroupMessage message = messageRepo.findById(messageId)
                .orElseThrow(() -> new ResourceNotFoundException("Message not found"));
        message.setPinned(pinned);
        return mapToMessageResponse(messageRepo.save(message));
    }

    private ChatGroup findGroup(String groupCode) {
        return groupRepo.findByGroupCode(groupCode)
                .orElseThrow(() -> new ResourceNotFoundException("Group not found"));
    }

    private Users findUser(Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private GroupResponse mapToResponse(ChatGroup group) {
        return GroupResponse.builder()
                .id(group.getId())
                .groupName(group.getGroupName())
                .groupCode(group.getGroupCode())
                .description(group.getDescription())
                .createdById(group.getCreatedBy().getId())
                .createdByName(group.getCreatedBy().getFirstName() + " " + group.getCreatedBy().getLastName())
                .memberCount(memberRepo.findByGroupId(group.getId()).size())
                .build();
    }

    private GroupMemberResponse mapToMemberResponse(GroupMember member) {
        return GroupMemberResponse.builder()
                .id(member.getId())
                .userId(member.getUser().getId())
                .userName(member.getUser().getFirstName() + " " + member.getUser().getLastName())
                .admin(member.getAdmin())
                .build();
    }

    private GroupMessageResponse mapToMessageResponse(GroupMessage message) {
        return GroupMessageResponse.builder()
                .id(message.getId())
                .groupCode(message.getGroup().getGroupCode())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFirstName() + " " + message.getSender().getLastName())
                .content(message.getContent())
                .pinned(message.getPinned())
                .createdAt(message.getCreatedAt())
                .build();
    }
}

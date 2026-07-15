package com.sridhar.teams_backend.service.impl;

import com.sridhar.teams_backend.dto.request.ChannelMessageRequest;
import com.sridhar.teams_backend.dto.request.ChannelRequest;
import com.sridhar.teams_backend.dto.response.ChannelMessageResponse;
import com.sridhar.teams_backend.dto.response.ChannelResponse;
import com.sridhar.teams_backend.entity.*;
import com.sridhar.teams_backend.exception.ResourceNotFoundException;
import com.sridhar.teams_backend.repository.ChannelMessageRepo;
import com.sridhar.teams_backend.repository.ChannelRepo;
import com.sridhar.teams_backend.repository.TeamRepo;
import com.sridhar.teams_backend.repository.UserRepo;
import com.sridhar.teams_backend.service.ChannelService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ChannelServiceImpl implements ChannelService {

    private final ChannelRepo channelRepo;
    private final ChannelMessageRepo channelMessageRepo;
    private final TeamRepo teamRepo;
    private final UserRepo userRepo;

    public ChannelServiceImpl(ChannelRepo channelRepo,
                              ChannelMessageRepo channelMessageRepo,
                              TeamRepo teamRepo,
                              UserRepo userRepo) {
        this.channelRepo = channelRepo;
        this.channelMessageRepo = channelMessageRepo;
        this.teamRepo = teamRepo;
        this.userRepo = userRepo;
    }

    @Override
    public ChannelResponse createChannel(ChannelRequest request) {
        Team team = teamRepo.findByTeamCode(request.getTeamCode())
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));

        Channel channel = Channel.builder()
                .channelName(request.getChannelName())
                .channelCode(generateChannelCode())
                .description(request.getDescription())
                .type(ChannelType.valueOf(request.getType().toUpperCase()))
                .team(team)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        return mapToResponse(channelRepo.save(channel));
    }

    @Override
    public List<ChannelResponse> getAllChannels() {
        return channelRepo.findAll().stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public List<ChannelResponse> getChannelsByTeam(String teamCode) {
        Team team = teamRepo.findByTeamCode(teamCode)
                .orElseThrow(() -> new ResourceNotFoundException("Team not found"));

        return channelRepo.findByTeamId(team.getId()).stream()
                .map(this::mapToResponse)
                .toList();
    }

    @Override
    public ChannelResponse getChannel(String channelCode) {
        return mapToResponse(findChannel(channelCode));
    }

    @Override
    public ChannelResponse updateChannel(String channelCode, ChannelRequest request) {
        Channel channel = findChannel(channelCode);
        channel.setChannelName(request.getChannelName());
        channel.setDescription(request.getDescription());
        channel.setType(ChannelType.valueOf(request.getType().toUpperCase()));
        channel.setUpdatedAt(LocalDateTime.now());
        return mapToResponse(channelRepo.save(channel));
    }

    @Override
    public void deleteChannel(String channelCode) {
        channelRepo.delete(findChannel(channelCode));
    }

    @Override
    public ChannelMessageResponse sendMessage(String channelCode, ChannelMessageRequest request) {
        Channel channel = findChannel(channelCode);
        Users sender = userRepo.findById(request.getSenderId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        ChannelMessage message = ChannelMessage.builder()
                .channel(channel)
                .sender(sender)
                .content(request.getContent())
                .announcement(Boolean.TRUE.equals(request.getAnnouncement()))
                .createdAt(LocalDateTime.now())
                .build();

        return mapToMessageResponse(channelMessageRepo.save(message));
    }

    @Override
    public List<ChannelMessageResponse> getMessages(String channelCode) {
        Channel channel = findChannel(channelCode);
        return channelMessageRepo.findByChannelIdOrderByCreatedAtAsc(channel.getId()).stream()
                .map(this::mapToMessageResponse)
                .toList();
    }

    @Override
    public List<ChannelMessageResponse> getAnnouncements(String channelCode) {
        Channel channel = findChannel(channelCode);
        return channelMessageRepo.findByChannelIdAndAnnouncementTrueOrderByCreatedAtDesc(channel.getId()).stream()
                .map(this::mapToMessageResponse)
                .toList();
    }

    private Channel findChannel(String channelCode) {
        return channelRepo.findByChannelCode(channelCode)
                .orElseThrow(() -> new ResourceNotFoundException("Channel not found"));
    }

    private String generateChannelCode() {
        return UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private ChannelResponse mapToResponse(Channel channel) {
        return ChannelResponse.builder()
                .id(channel.getId())
                .channelName(channel.getChannelName())
                .channelCode(channel.getChannelCode())
                .description(channel.getDescription())
                .type(channel.getType().name())
                .teamCode(channel.getTeam().getTeamCode())
                .teamName(channel.getTeam().getTeamName())
                .build();
    }

    private ChannelMessageResponse mapToMessageResponse(ChannelMessage message) {
        return ChannelMessageResponse.builder()
                .id(message.getId())
                .content(message.getContent())
                .announcement(message.getAnnouncement())
                .senderId(message.getSender().getId())
                .senderName(message.getSender().getFirstName() + " " + message.getSender().getLastName())
                .channelCode(message.getChannel().getChannelCode())
                .createdAt(message.getCreatedAt())
                .build();
    }
}

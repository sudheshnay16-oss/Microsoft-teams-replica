package com.sridhar.teams_backend.service;

import com.sridhar.teams_backend.dto.request.ChannelMessageRequest;
import com.sridhar.teams_backend.dto.request.ChannelRequest;
import com.sridhar.teams_backend.dto.response.ChannelMessageResponse;
import com.sridhar.teams_backend.dto.response.ChannelResponse;
import jakarta.validation.Valid;

import java.util.List;

public interface ChannelService {
    ChannelResponse createChannel(@Valid ChannelRequest request);
    List<ChannelResponse> getAllChannels();
    List<ChannelResponse> getChannelsByTeam(String teamCode);
    ChannelResponse getChannel(String channelCode);
    ChannelResponse updateChannel(String channelCode, @Valid ChannelRequest request);
    void deleteChannel(String channelCode);

    ChannelMessageResponse sendMessage(String channelCode, @Valid ChannelMessageRequest request);
    List<ChannelMessageResponse> getMessages(String channelCode);
    List<ChannelMessageResponse> getAnnouncements(String channelCode);
}

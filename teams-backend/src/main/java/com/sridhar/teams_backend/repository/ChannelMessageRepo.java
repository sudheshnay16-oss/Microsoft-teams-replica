package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.ChannelMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChannelMessageRepo extends JpaRepository<ChannelMessage, Long> {
    List<ChannelMessage> findByChannelIdOrderByCreatedAtAsc(Long channelId);
    List<ChannelMessage> findByChannelIdAndAnnouncementTrueOrderByCreatedAtDesc(Long channelId);
}

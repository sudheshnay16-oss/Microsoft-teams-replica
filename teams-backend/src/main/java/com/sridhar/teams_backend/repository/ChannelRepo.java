package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.Channel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ChannelRepo extends JpaRepository<Channel, Long> {
    Optional<Channel> findByChannelCode(String channelCode);
    List<Channel> findByTeamId(Long teamId);
}

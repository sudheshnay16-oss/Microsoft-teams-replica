package com.sridhar.teams_backend.repository;

import com.sridhar.teams_backend.entity.DirectMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface DirectMessageRepo extends JpaRepository<DirectMessage, Long> {

    @Query("select m from DirectMessage m where (m.sender.id = :a and m.receiver.id = :b) " +
           "or (m.sender.id = :b and m.receiver.id = :a) order by m.createdAt asc")
    List<DirectMessage> findConversation(@Param("a") Long a, @Param("b") Long b);

    List<DirectMessage> findBySenderIdOrReceiverId(Long senderId, Long receiverId);

    @Query("select m from DirectMessage m where m.sender.id = :partnerId " +
           "and m.receiver.id = :userId and m.readAt is null")
    List<DirectMessage> findUnread(@Param("partnerId") Long partnerId, @Param("userId") Long userId);
}

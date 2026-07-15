package com.sridhar.teams_backend.controller;

import com.sridhar.teams_backend.dto.request.ChannelMessageRequest;
import com.sridhar.teams_backend.dto.request.ChannelRequest;
import com.sridhar.teams_backend.dto.response.ChannelMessageResponse;
import com.sridhar.teams_backend.dto.response.ChannelResponse;
import com.sridhar.teams_backend.service.ChannelService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/channels")
@CrossOrigin("http://localhost:5173")
public class ChannelController {

    private final ChannelService channelService;

    public ChannelController(ChannelService channelService) {
        this.channelService = channelService;
    }

    @PostMapping
    public ResponseEntity<ChannelResponse> createChannel(@Valid @RequestBody ChannelRequest request) {
        return new ResponseEntity<>(channelService.createChannel(request), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<ChannelResponse>> getAllChannels() {
        return ResponseEntity.ok(channelService.getAllChannels());
    }

    @GetMapping("/team/{teamCode}")
    public ResponseEntity<List<ChannelResponse>> getChannelsByTeam(@PathVariable String teamCode) {
        return ResponseEntity.ok(channelService.getChannelsByTeam(teamCode));
    }

    @GetMapping("/{channelCode}")
    public ResponseEntity<ChannelResponse> getChannel(@PathVariable String channelCode) {
        return ResponseEntity.ok(channelService.getChannel(channelCode));
    }

    @PutMapping("/{channelCode}")
    public ResponseEntity<ChannelResponse> updateChannel(@PathVariable String channelCode,
                                                         @RequestBody ChannelRequest request) {
        return ResponseEntity.ok(channelService.updateChannel(channelCode, request));
    }

    @DeleteMapping("/{channelCode}")
    public ResponseEntity<String> deleteChannel(@PathVariable String channelCode) {
        channelService.deleteChannel(channelCode);
        return ResponseEntity.ok("Channel is Deleted");
    }

    @PostMapping("/{channelCode}/messages")
    public ResponseEntity<ChannelMessageResponse> sendMessage(@PathVariable String channelCode,
                                                              @Valid @RequestBody ChannelMessageRequest request) {
        return new ResponseEntity<>(channelService.sendMessage(channelCode, request), HttpStatus.CREATED);
    }

    @GetMapping("/{channelCode}/messages")
    public ResponseEntity<List<ChannelMessageResponse>> getMessages(@PathVariable String channelCode) {
        return ResponseEntity.ok(channelService.getMessages(channelCode));
    }

    @GetMapping("/{channelCode}/announcements")
    public ResponseEntity<List<ChannelMessageResponse>> getAnnouncements(@PathVariable String channelCode) {
        return ResponseEntity.ok(channelService.getAnnouncements(channelCode));
    }
}

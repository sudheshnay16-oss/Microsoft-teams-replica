package com.sridhar.teams_backend.controller;

import com.sridhar.teams_backend.dto.request.GroupMessageRequest;
import com.sridhar.teams_backend.dto.request.GroupRequest;
import com.sridhar.teams_backend.dto.response.GroupMemberResponse;
import com.sridhar.teams_backend.dto.response.GroupMessageResponse;
import com.sridhar.teams_backend.dto.response.GroupResponse;
import com.sridhar.teams_backend.service.GroupService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/groups")
@CrossOrigin("http://localhost:5173")
public class GroupController {

    private final GroupService groupService;

    public GroupController(GroupService groupService) {
        this.groupService = groupService;
    }

    @PostMapping
    public ResponseEntity<GroupResponse> createGroup(@Valid @RequestBody GroupRequest request) {
        return new ResponseEntity<>(groupService.createGroup(request), HttpStatus.CREATED);
    }

    @GetMapping("/my/{userId}")
    public ResponseEntity<List<GroupResponse>> getMyGroups(@PathVariable Long userId) {
        return ResponseEntity.ok(groupService.getMyGroups(userId));
    }

    @GetMapping("/{groupCode}")
    public ResponseEntity<GroupResponse> getGroup(@PathVariable String groupCode) {
        return ResponseEntity.ok(groupService.getGroup(groupCode));
    }

    @PostMapping("/{groupCode}/members/{userId}")
    public ResponseEntity<GroupMemberResponse> addMember(@PathVariable String groupCode,
                                                         @PathVariable Long userId,
                                                         @RequestParam(defaultValue = "false") boolean admin) {
        return new ResponseEntity<>(groupService.addMember(groupCode, userId, admin), HttpStatus.CREATED);
    }

    @DeleteMapping("/{groupCode}/members/{userId}")
    public ResponseEntity<String> removeMember(@PathVariable String groupCode,
                                               @PathVariable Long userId) {
        groupService.removeMember(groupCode, userId);
        return ResponseEntity.ok("Member removed");
    }

    @GetMapping("/{groupCode}/members")
    public ResponseEntity<List<GroupMemberResponse>> getMembers(@PathVariable String groupCode) {
        return ResponseEntity.ok(groupService.getMembers(groupCode));
    }

    @PostMapping("/{groupCode}/messages")
    public ResponseEntity<GroupMessageResponse> sendMessage(@PathVariable String groupCode,
                                                            @Valid @RequestBody GroupMessageRequest request) {
        return new ResponseEntity<>(groupService.sendMessage(groupCode, request), HttpStatus.CREATED);
    }

    @GetMapping("/{groupCode}/messages")
    public ResponseEntity<List<GroupMessageResponse>> getMessages(@PathVariable String groupCode) {
        return ResponseEntity.ok(groupService.getMessages(groupCode));
    }

    @GetMapping("/{groupCode}/messages/pinned")
    public ResponseEntity<List<GroupMessageResponse>> getPinnedMessages(@PathVariable String groupCode) {
        return ResponseEntity.ok(groupService.getPinnedMessages(groupCode));
    }

    @PutMapping("/messages/{messageId}/pin")
    public ResponseEntity<GroupMessageResponse> pinMessage(@PathVariable Long messageId,
                                                           @RequestParam boolean pinned) {
        return ResponseEntity.ok(groupService.pinMessage(messageId, pinned));
    }
}

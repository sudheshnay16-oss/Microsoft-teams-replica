# Real Audio Calling + Video Meetings Upgrade (Modules 6 & 7)

This adds REAL microphone audio to Calls and REAL camera video + screen sharing
to Meetings, using WebRTC with a WebSocket signaling channel in the backend.

## Files

Backend (copy over your project, replacing when asked):
- teams-backend/pom.xml                                  (adds spring-boot-starter-websocket, keeps H2)
- .../config/WebSocketConfig.java                        (NEW - WebSocket/STOMP setup)
- .../controller/SignalingController.java                (NEW - relays call/meeting signals)

Frontend:
- teams-frontend/src/Services/signaling.js               (NEW - WebSocket client helper)
- teams-frontend/src/Pages/Calls.jsx                     (REPLACED - real audio calls with ringing popup)
- teams-frontend/src/Pages/Meetings.jsx                  (REPLACED - opens the video room)
- teams-frontend/src/Components/MeetingRoom.jsx          (NEW - video grid, mute, camera toggle, screen share)

## Install steps

1. Extract this zip over the project root (replace files when asked).
2. In a terminal:  cd teams-frontend  and run:
       npm install @stomp/stompjs
3. Restart the backend (Ctrl+C in its terminal, then .\mvnw.cmd spring-boot:run).
   First start downloads the websocket library once.
4. Restart the frontend (npm run dev).

## How to demo (single laptop)

You need TWO users in TWO separate browser windows:
- Window 1: normal Chrome  -> login as user A
- Window 2: Chrome Incognito window (Ctrl+Shift+N) -> register/login as user B

AUDIO CALL:
- Both windows open the Calls page (important - the ringing popup only shows there).
- Window 1: enter user B's id (2) -> Start Call.
- Window 2: "Incoming call" appears -> Answer. Allow microphone when asked.
- Speak - audio flows both ways. Try Mute / End Call.

VIDEO MEETING:
- Window 1: Meetings -> Schedule Meeting -> Open -> "Join with Video". Allow camera.
- Window 2: Meetings -> Open the same meeting -> "Join with Video".
- Both videos appear in the grid. Try Mute, Video Off, Share Screen.

Notes:
- Browsers only allow camera/mic on localhost or HTTPS - localhost is fine.
- Both users must be on the same laptop or same network for this simple STUN-only setup.

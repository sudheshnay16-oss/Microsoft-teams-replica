import { useEffect, useRef, useState } from "react";

import { createSignaling, RTC_CONFIG } from "../Services/signaling";
import { exitMeeting } from "../Services/MeetingServices";

function MeetingRoom({ meeting, onLeave }) {

    const userId = Number(localStorage.getItem("userId"));

    const [remoteStreams, setRemoteStreams] = useState({});
    const [muted, setMuted] = useState(false);
    const [videoOn, setVideoOn] = useState(true);
    const [sharing, setSharing] = useState(false);

    const sigRef = useRef(null);
    const pcsRef = useRef({});
    const localStreamRef = useRef(null);
    const localVideoRef = useRef(null);
    const cameraTrackRef = useRef(null);
    const pendingIceRef = useRef({});

    const flushPendingIce = async (peerId) => {
        const pc = pcsRef.current[peerId];
        const pending = pendingIceRef.current[peerId] || [];
        for (const candidate of pending) {
            try {
                await pc.addIceCandidate(candidate);
            } catch (error) {
                console.error(error);
            }
        }
        pendingIceRef.current[peerId] = [];
    };

    useEffect(() => {
        start();
        return () => stopEverything(false);
    }, []);

    const start = async () => {

        try {

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: true
            });

            localStreamRef.current = stream;
            cameraTrackRef.current = stream.getVideoTracks()[0];

            if (localVideoRef.current) {
                localVideoRef.current.srcObject = stream;
            }

            const sig = createSignaling(() => {

                sig.subscribe(`/topic/meeting/${meeting.meetingCode}`, handleSignal);

                // Announce ourselves; existing participants will send us offers
                sig.send("/app/meeting-signal", {
                    type: "join",
                    meetingCode: meeting.meetingCode,
                    from: userId
                });
            });

            sigRef.current = sig;

        } catch (error) {
            console.error(error);
            alert("Camera/Microphone permission is needed to join with video.");
        }
    };

    const createPc = (peerId) => {

        const pc = new RTCPeerConnection(RTC_CONFIG);

        localStreamRef.current.getTracks()
            .forEach(track => pc.addTrack(track, localStreamRef.current));

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                sigRef.current.send("/app/meeting-signal", {
                    type: "ice",
                    meetingCode: meeting.meetingCode,
                    to: peerId,
                    from: userId,
                    candidate: event.candidate
                });
            }
        };

        pc.ontrack = (event) => {
            setRemoteStreams(prev => ({
                ...prev,
                [peerId]: event.streams[0]
            }));
        };

        pcsRef.current[peerId] = pc;

        return pc;
    };

    const handleSignal = async (msg) => {

        if (msg.from === userId) return;

        if (msg.type === "join") {

            // A new participant joined - send them an offer
            const pc = createPc(msg.from);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            sigRef.current.send("/app/meeting-signal", {
                type: "offer",
                meetingCode: meeting.meetingCode,
                to: msg.from,
                from: userId,
                sdp: offer
            });

        } else if (msg.type === "offer" && msg.to === userId) {

            const pc = createPc(msg.from);
            await pc.setRemoteDescription(msg.sdp);
            await flushPendingIce(msg.from);

            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);

            sigRef.current.send("/app/meeting-signal", {
                type: "answer",
                meetingCode: meeting.meetingCode,
                to: msg.from,
                from: userId,
                sdp: answer
            });

        } else if (msg.type === "answer" && msg.to === userId) {

            const pc = pcsRef.current[msg.from];
            if (pc) {
                await pc.setRemoteDescription(msg.sdp);
                await flushPendingIce(msg.from);
            }

        } else if (msg.type === "ice" && msg.to === userId) {

            const pc = pcsRef.current[msg.from];
            if (pc && pc.remoteDescription) {
                try {
                    await pc.addIceCandidate(msg.candidate);
                } catch (error) {
                    console.error(error);
                }
            } else {
                // Connection not ready yet - keep the candidate for later
                if (!pendingIceRef.current[msg.from]) {
                    pendingIceRef.current[msg.from] = [];
                }
                pendingIceRef.current[msg.from].push(msg.candidate);
            }

        } else if (msg.type === "leave") {

            const pc = pcsRef.current[msg.from];
            if (pc) pc.close();
            delete pcsRef.current[msg.from];

            setRemoteStreams(prev => {
                const next = { ...prev };
                delete next[msg.from];
                return next;
            });
        }
    };

    // ---------- Controls ----------

    const toggleMute = () => {
        const next = !muted;
        localStreamRef.current.getAudioTracks()
            .forEach(track => track.enabled = !next);
        setMuted(next);
    };

    const toggleVideo = () => {
        const next = !videoOn;
        localStreamRef.current.getVideoTracks()
            .forEach(track => track.enabled = next);
        setVideoOn(next);
    };

    const replaceVideoTrack = (newTrack) => {
        Object.values(pcsRef.current).forEach(pc => {
            const sender = pc.getSenders()
                .find(s => s.track && s.track.kind === "video");
            if (sender) sender.replaceTrack(newTrack);
        });
        if (localVideoRef.current) {
            const stream = new MediaStream([
                newTrack,
                ...localStreamRef.current.getAudioTracks()
            ]);
            localVideoRef.current.srcObject = stream;
        }
    };

    const shareScreen = async () => {

        try {

            const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const screenTrack = screenStream.getVideoTracks()[0];

            replaceVideoTrack(screenTrack);
            setSharing(true);

            // When the user clicks the browser's "Stop sharing" button
            screenTrack.onended = () => {
                replaceVideoTrack(cameraTrackRef.current);
                setSharing(false);
            };

        } catch (error) {
            console.error(error);
        }
    };

    const stopShare = () => {
        replaceVideoTrack(cameraTrackRef.current);
        setSharing(false);
    };

    const stopEverything = (notify) => {

        if (notify && sigRef.current) {
            sigRef.current.send("/app/meeting-signal", {
                type: "leave",
                meetingCode: meeting.meetingCode,
                from: userId
            });
        }

        Object.values(pcsRef.current).forEach(pc => pc.close());
        pcsRef.current = {};

        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
        }

        if (sigRef.current) {
            sigRef.current.disconnect();
        }
    };

    const handleLeave = async () => {

        stopEverything(true);

        try {
            await exitMeeting(meeting.meetingCode, userId);
        } catch (error) {
            console.error(error);
        }

        onLeave();
    };

    const videoBoxStyle = {
        width: "320px",
        height: "240px",
        background: "#000",
        borderRadius: "10px",
        objectFit: "cover"
    };

    return (

        <div
            style={{
                background: "#1e1e2f",
                borderRadius: "10px",
                padding: "20px",
                color: "white"
            }}
        >

            <h2>🎥 {meeting.title}</h2>

            <div
                style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "15px",
                    margin: "20px 0"
                }}
            >

                <div>
                    <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                        style={videoBoxStyle}
                    />
                    <p style={{ textAlign: "center" }}>You {muted ? "(muted)" : ""}</p>
                </div>

                {Object.entries(remoteStreams).map(([peerId, stream]) => (

                    <div key={peerId}>
                        <video
                            autoPlay
                            playsInline
                            style={videoBoxStyle}
                            ref={(el) => {
                                if (el && el.srcObject !== stream) {
                                    el.srcObject = stream;
                                    el.volume = 1;
                                    el.play().catch(() => {});
                                }
                            }}
                        />
                        <audio
                            autoPlay
                            ref={(el) => {
                                if (el && el.srcObject !== stream) {
                                    el.srcObject = stream;
                                    el.volume = 1;
                                    el.play().catch(() => {});
                                }
                            }}
                        />
                        <p style={{ textAlign: "center" }}>User {peerId}</p>
                    </div>

                ))}

            </div>

            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>

                <button onClick={toggleMute}>
                    {muted ? "🎤 Unmute" : "🔇 Mute"}
                </button>

                <button onClick={toggleVideo}>
                    {videoOn ? "📷 Video Off" : "📷 Video On"}
                </button>

                {!sharing ? (
                    <button onClick={shareScreen}>
                        🖥️ Share Screen
                    </button>
                ) : (
                    <button onClick={stopShare}>
                        🖥️ Stop Sharing
                    </button>
                )}

                <button
                    onClick={handleLeave}
                    style={{
                        background: "red",
                        color: "white",
                        border: "none",
                        borderRadius: "5px",
                        padding: "5px 15px",
                        cursor: "pointer"
                    }}
                >
                    Leave Meeting
                </button>

            </div>

        </div>

    );

}

export default MeetingRoom;

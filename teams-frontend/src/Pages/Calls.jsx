import { useEffect, useRef, useState } from "react";

import {
    beginCall,
    pickCall,
    hangUp,
    setMute,
    fetchCallHistory
} from "../Services/CallServices";

import { createSignaling, RTC_CONFIG } from "../Services/signaling";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/SideBar";

function Calls() {

    const userId = Number(localStorage.getItem("userId"));

    const [history, setHistory] = useState([]);
    const [activeCall, setActiveCall] = useState(null);
    const [incomingCall, setIncomingCall] = useState(null);
    const [receiverId, setReceiverId] = useState("");
    const [muted, setMuted] = useState(false);
    const [status, setStatus] = useState("");

    const sigRef = useRef(null);
    const pcRef = useRef(null);
    const localStreamRef = useRef(null);
    const peerIdRef = useRef(null);
    const callCodeRef = useRef(null);
    const remoteAudioRef = useRef(null);
    const pendingIceRef = useRef([]);

    useEffect(() => {

        loadHistory();

        const sig = createSignaling(() => {
            sig.subscribe(`/topic/signal/${userId}`, handleSignal);
        });

        sigRef.current = sig;

        return () => {
            cleanupCall();
            sig.disconnect();
        };

    }, []);

    const loadHistory = async () => {
        try {
            const response = await fetchCallHistory(userId);
            setHistory(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    // ---------- WebRTC helpers ----------

    const createPeerConnection = (peerId) => {

        const pc = new RTCPeerConnection(RTC_CONFIG);

        pc.onicecandidate = (event) => {
            if (event.candidate) {
                sigRef.current.send("/app/signal", {
                    type: "ice",
                    to: peerId,
                    from: userId,
                    candidate: event.candidate
                });
            }
        };

        pc.ontrack = (event) => {
            if (remoteAudioRef.current) {
                remoteAudioRef.current.srcObject = event.streams[0];
                remoteAudioRef.current.play().catch(() => {});
            }
        };

        pcRef.current = pc;
        peerIdRef.current = peerId;

        return pc;
    };

    const getMic = async () => {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        localStreamRef.current = stream;
        return stream;
    };

    const cleanupCall = () => {

        if (pcRef.current) {
            pcRef.current.close();
            pcRef.current = null;
        }

        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach(track => track.stop());
            localStreamRef.current = null;
        }

        peerIdRef.current = null;
        callCodeRef.current = null;
        pendingIceRef.current = [];

        setActiveCall(null);
        setIncomingCall(null);
        setMuted(false);
        setStatus("");
    };

    // ---------- Signaling handler ----------

    const handleSignal = async (msg) => {

        if (msg.type === "offer") {
            // Someone is calling us
            setIncomingCall(msg);

        } else if (msg.type === "answer") {
            // Our call was answered
            await pcRef.current.setRemoteDescription(msg.sdp);
            await flushPendingIce();
            setStatus("ONGOING");

        } else if (msg.type === "ice") {
            if (pcRef.current && pcRef.current.remoteDescription) {
                try {
                    await pcRef.current.addIceCandidate(msg.candidate);
                } catch (error) {
                    console.error(error);
                }
            } else {
                // Connection not ready yet - keep the candidate for later
                pendingIceRef.current.push(msg.candidate);
            }

        } else if (msg.type === "end") {
            cleanupCall();
            loadHistory();
        }
    };

    const flushPendingIce = async () => {
        for (const candidate of pendingIceRef.current) {
            try {
                await pcRef.current.addIceCandidate(candidate);
            } catch (error) {
                console.error(error);
            }
        }
        pendingIceRef.current = [];
    };

    // ---------- Actions ----------

    const handleStartCall = async (e) => {

        e.preventDefault();

        try {

            const response = await beginCall({
                callerId: userId,
                receiverId: Number(receiverId),
                type: "ONE_TO_ONE"
            });

            const call = response.data;
            callCodeRef.current = call.callCode;

            const stream = await getMic();
            const pc = createPeerConnection(Number(receiverId));

            stream.getTracks().forEach(track => pc.addTrack(track, stream));

            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            sigRef.current.send("/app/signal", {
                type: "offer",
                to: Number(receiverId),
                from: userId,
                fromName: call.callerName,
                callCode: call.callCode,
                sdp: offer
            });

            setActiveCall(call);
            setStatus("RINGING");

        } catch (error) {
            console.error(error);
            alert("Could not start call. Check the receiver id and microphone permission.");
        }
    };

    const handleAnswer = async () => {

        try {

            const offer = incomingCall;
            callCodeRef.current = offer.callCode;

            const response = await pickCall(offer.callCode);

            const stream = await getMic();
            const pc = createPeerConnection(offer.from);

            stream.getTracks().forEach(track => pc.addTrack(track, stream));

            await pc.setRemoteDescription(offer.sdp);
            await flushPendingIce();

            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);

            sigRef.current.send("/app/signal", {
                type: "answer",
                to: offer.from,
                from: userId,
                sdp: answer
            });

            setActiveCall(response.data);
            setIncomingCall(null);
            setStatus("ONGOING");

        } catch (error) {
            console.error(error);
        }
    };

    const handleDecline = async () => {
        try {
            await hangUp(incomingCall.callCode);
            sigRef.current.send("/app/signal", {
                type: "end",
                to: incomingCall.from,
                from: userId
            });
        } catch (error) {
            console.error(error);
        }
        setIncomingCall(null);
        loadHistory();
    };

    const handleEnd = async () => {

        try {
            await hangUp(callCodeRef.current);
        } catch (error) {
            console.error(error);
        }

        if (peerIdRef.current) {
            sigRef.current.send("/app/signal", {
                type: "end",
                to: peerIdRef.current,
                from: userId
            });
        }

        cleanupCall();
        loadHistory();
    };

    const handleMute = async () => {

        const next = !muted;

        if (localStreamRef.current) {
            localStreamRef.current.getAudioTracks()
                .forEach(track => track.enabled = !next);
        }

        try {
            await setMute(callCodeRef.current, userId, next);
        } catch (error) {
            console.error(error);
        }

        setMuted(next);
    };

    return (

        <div>

            <Sidebar />

            <Navbar />

            <audio ref={remoteAudioRef} autoPlay />

            <div
                style={{
                    marginLeft: "250px",
                    padding: "30px",
                    marginTop: "20px"
                }}
            >

                <h1>Audio Calls</h1>

                <hr />

                {incomingCall && !activeCall && (

                    <div
                        style={{
                            background: "#fff3cd",
                            borderRadius: "10px",
                            padding: "20px",
                            margin: "20px 0"
                        }}
                    >

                        <h2>📞 Incoming call from {incomingCall.fromName || `User ${incomingCall.from}`}</h2>

                        <div style={{ display: "flex", gap: "10px", marginTop: "15px" }}>

                            <button
                                onClick={handleAnswer}
                                style={{
                                    padding: "10px 25px",
                                    background: "green",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "5px",
                                    cursor: "pointer"
                                }}
                            >
                                Answer
                            </button>

                            <button
                                onClick={handleDecline}
                                style={{
                                    padding: "10px 25px",
                                    background: "red",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "5px",
                                    cursor: "pointer"
                                }}
                            >
                                Decline
                            </button>

                        </div>

                    </div>

                )}

                {!activeCall && !incomingCall && (

                    <form
                        onSubmit={handleStartCall}
                        style={{
                            display: "flex",
                            gap: "10px",
                            margin: "20px 0"
                        }}
                    >

                        <input
                            type="number"
                            placeholder="Receiver User Id"
                            value={receiverId}
                            onChange={(e) => setReceiverId(e.target.value)}
                            required
                            style={{ padding: "10px" }}
                        />

                        <button
                            type="submit"
                            style={{
                                padding: "10px 20px",
                                background: "green",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer"
                            }}
                        >
                            📞 Start Call
                        </button>

                    </form>

                )}

                {activeCall && (

                    <div
                        style={{
                            background: "#fff",
                            borderRadius: "10px",
                            padding: "20px",
                            marginBottom: "20px",
                            boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)"
                        }}
                    >

                        <h2>
                            {activeCall.callerName} → {activeCall.receiverName}
                        </h2>

                        <p>
                            <strong>Status : </strong>
                            {status === "RINGING" ? "Ringing..." : "Connected 🔊"}
                        </p>

                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                marginTop: "20px"
                            }}
                        >

                            <button onClick={handleMute}>
                                {muted ? "Unmute" : "Mute"}
                            </button>

                            <button
                                onClick={handleEnd}
                                style={{
                                    background: "red",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "5px",
                                    padding: "5px 15px",
                                    cursor: "pointer"
                                }}
                            >
                                End Call
                            </button>

                        </div>

                    </div>

                )}

                <h2>Call History</h2>

                {history.length === 0 ? (

                    <h3>No Calls Found</h3>

                ) : (

                    history.map(call => (

                        <div
                            key={call.callCode}
                            style={{
                                background: "#fff",
                                borderRadius: "10px",
                                padding: "15px",
                                marginBottom: "10px",
                                boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)"
                            }}
                        >

                            <p>
                                <strong>
                                    {call.callerName} → {call.receiverName}
                                </strong>
                            </p>

                            <p>Status : {call.status}</p>

                            <small>
                                {new Date(call.createdAt).toLocaleString()}
                            </small>

                        </div>

                    ))

                )}

            </div>

        </div>

    );

}

export default Calls;

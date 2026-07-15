import { useEffect, useState } from "react";

import {
    bookMeeting,
    fetchMeetings,
    editMeeting,
    beginMeeting,
    finishMeeting,
    dropMeeting,
    enterMeeting
} from "../Services/MeetingServices";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/SideBar";
import MeetingForm from "../Components/MeetingForm";
import MeetingRoom from "../Components/MeetingRoom";

function Meetings() {

    const userId = Number(localStorage.getItem("userId"));

    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [selectedMeeting, setSelectedMeeting] = useState(null);

    const [openMeeting, setOpenMeeting] = useState(null);
    const [inRoom, setInRoom] = useState(false);

    useEffect(() => {
        loadMeetings();
    }, []);

    const loadMeetings = async () => {
        try {
            const response = await fetchMeetings();
            setMeetings(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Schedule Meeting
    const handleSchedule = async (meeting) => {
        try {
            await bookMeeting(meeting);
            setShowForm(false);
            loadMeetings();
        } catch (error) {
            console.error(error);
        }
    };

    // Update Meeting
    const handleUpdate = async (meeting) => {
        try {
            await editMeeting(selectedMeeting.meetingCode, meeting);
            setShowForm(false);
            setSelectedMeeting(null);
            loadMeetings();
        } catch (error) {
            console.error(error);
        }
    };

    // Join with video
    const handleJoinRoom = async () => {

        try {

            if (openMeeting.status === "SCHEDULED") {
                await beginMeeting(openMeeting.meetingCode);
            }

            await enterMeeting(openMeeting.meetingCode, userId);

            setInRoom(true);

        } catch (error) {
            console.error(error);
        }
    };

    const handleEndMeeting = async () => {
        try {
            await finishMeeting(openMeeting.meetingCode);
            setOpenMeeting(null);
            setInRoom(false);
            loadMeetings();
        } catch (error) {
            console.error(error);
        }
    };

    const handleCancel = async (meetingCode) => {

        const confirmCancel = window.confirm(
            "Are you sure you want to cancel this meeting?"
        );

        if (!confirmCancel) return;

        try {
            await dropMeeting(meetingCode);
            loadMeetings();
        } catch (error) {
            console.error(error);
        }
    };

    if (loading) {
        return <h2>Loading Meetings...</h2>;
    }

    return (

        <div>

            <Sidebar />

            <Navbar />

            <div
                style={{
                    marginLeft: "250px",
                    padding: "30px",
                    marginTop: "20px"
                }}
            >

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "30px"
                    }}
                >

                    <h1>Meetings</h1>

                    <button
                        onClick={() => {
                            setSelectedMeeting(null);
                            setShowForm(true);
                        }}
                        style={{
                            padding: "10px 20px",
                            background: "#1e0f13",
                            color: "white",
                            border: "none",
                            borderRadius: "5px",
                            cursor: "pointer"
                        }}
                    >
                        + Schedule Meeting
                    </button>

                </div>

                <hr />

                {!openMeeting && (

                    meetings.length === 0 ? (

                        <h3>No Meetings Found</h3>

                    ) : (

                        meetings.map(meeting => (

                            <div
                                key={meeting.meetingCode}
                                style={{
                                    background: "#fff",
                                    borderRadius: "10px",
                                    padding: "20px",
                                    marginBottom: "20px",
                                    boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)"
                                }}
                            >

                                <h2>{meeting.title}</h2>

                                <p>{meeting.description}</p>

                                <p>
                                    <strong>Host : </strong>
                                    {meeting.hostName}
                                </p>

                                <p>
                                    <strong>Scheduled : </strong>
                                    {new Date(meeting.scheduledAt).toLocaleString()}
                                    {" "}({meeting.durationMinutes} mins)
                                </p>

                                <p>
                                    <strong>Status : </strong>
                                    {meeting.status}
                                </p>

                                <p>
                                    <strong>Meeting Code : </strong>
                                    {meeting.meetingCode}
                                </p>

                                <div style={{ marginTop: "20px" }}>

                                    <button
                                        onClick={() => setOpenMeeting(meeting)}
                                        style={{ marginRight: "10px" }}
                                    >
                                        Open
                                    </button>

                                    <button
                                        onClick={() => {
                                            setSelectedMeeting(meeting);
                                            setShowForm(true);
                                        }}
                                        style={{ marginRight: "10px" }}
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleCancel(meeting.meetingCode)}
                                    >
                                        Cancel Meeting
                                    </button>

                                </div>

                            </div>

                        ))

                    )

                )}

                {openMeeting && !inRoom && (

                    <div
                        style={{
                            background: "#fff",
                            borderRadius: "10px",
                            padding: "20px",
                            boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)"
                        }}
                    >

                        <div
                            style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center"
                            }}
                        >

                            <h2>{openMeeting.title}</h2>

                            <button onClick={() => setOpenMeeting(null)}>
                                Back to Meetings
                            </button>

                        </div>

                        <p>
                            <strong>Status : </strong>
                            {openMeeting.status}
                        </p>

                        <p>
                            <strong>Host : </strong>
                            {openMeeting.hostName}
                        </p>

                        <div
                            style={{
                                display: "flex",
                                gap: "10px",
                                margin: "20px 0"
                            }}
                        >

                            <button
                                onClick={handleJoinRoom}
                                style={{
                                    padding: "10px 25px",
                                    background: "green",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "5px",
                                    cursor: "pointer"
                                }}
                            >
                                🎥 Join with Video
                            </button>

                            <button
                                onClick={handleEndMeeting}
                                style={{
                                    background: "red",
                                    color: "white",
                                    border: "none",
                                    borderRadius: "5px",
                                    padding: "5px 15px",
                                    cursor: "pointer"
                                }}
                            >
                                End Meeting
                            </button>

                        </div>

                    </div>

                )}

                {openMeeting && inRoom && (

                    <MeetingRoom
                        meeting={openMeeting}
                        onLeave={() => {
                            setInRoom(false);
                            loadMeetings();
                        }}
                    />

                )}

                {showForm && (

                    <MeetingForm
                        initialData={selectedMeeting}
                        onSave={
                            selectedMeeting
                                ? handleUpdate
                                : handleSchedule
                        }
                        onCancel={() => {
                            setShowForm(false);
                            setSelectedMeeting(null);
                        }}
                    />

                )}

            </div>

        </div>

    );

}

export default Meetings;

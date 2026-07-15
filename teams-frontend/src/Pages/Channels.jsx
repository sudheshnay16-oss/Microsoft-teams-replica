import { useEffect, useState } from "react";

import {
    fetchChannels,
    saveChannel,
    editChannel,
    removeChannel,
    fetchMessages,
    postMessage,
    fetchAnnouncements
} from "../Services/ChannelServices";

import { fetchTeams } from "../Services/TeamServices";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/SideBar";
import ChannelCard from "../Components/ChannelCard";
import ChannelForm from "../Components/ChannelForm";

function Channels() {

    const [channels, setChannels] = useState([]);
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);

    const [showForm, setShowForm] = useState(false);
    const [selectedChannel, setSelectedChannel] = useState(null);

    const [openChannel, setOpenChannel] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [isAnnouncement, setIsAnnouncement] = useState(false);
    const [showAnnouncementsOnly, setShowAnnouncementsOnly] = useState(false);

    useEffect(() => {
        loadChannels();
        loadTeams();
    }, []);

    const loadChannels = async () => {
        try {
            const response = await fetchChannels();
            setChannels(response.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const loadTeams = async () => {
        try {
            const response = await fetchTeams();
            setTeams(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    // Create Channel
    const handleCreateChannel = async (channel) => {
        try {
            await saveChannel(channel);
            setShowForm(false);
            loadChannels();
        } catch (error) {
            console.error(error);
        }
    };

    // Update Channel
    const handleUpdateChannel = async (channel) => {
        try {
            await editChannel(selectedChannel.channelCode, channel);
            setShowForm(false);
            setSelectedChannel(null);
            loadChannels();
        } catch (error) {
            console.error(error);
        }
    };

    // Delete Channel
    const handleDelete = async (channelCode) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this channel?"
        );

        if (!confirmDelete) return;

        try {
            await removeChannel(channelCode);
            loadChannels();
        } catch (error) {
            console.error(error);
        }
    };

    // Open Channel (chat view)
    const handleOpen = async (channel) => {
        setOpenChannel(channel);
        setShowAnnouncementsOnly(false);
        loadMessages(channel.channelCode, false);
    };

    const loadMessages = async (channelCode, announcementsOnly) => {
        try {
            const response = announcementsOnly
                ? await fetchAnnouncements(channelCode)
                : await fetchMessages(channelCode);
            setMessages(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    // Send Message / Announcement
    const handleSendMessage = async (e) => {

        e.preventDefault();

        if (!newMessage.trim()) return;

        try {

            await postMessage(openChannel.channelCode, {
                senderId: Number(localStorage.getItem("userId")),
                content: newMessage,
                announcement: isAnnouncement
            });

            setNewMessage("");
            setIsAnnouncement(false);
            loadMessages(openChannel.channelCode, showAnnouncementsOnly);

        } catch (error) {
            console.error(error);
        }
    };

    const toggleAnnouncementView = () => {
        const next = !showAnnouncementsOnly;
        setShowAnnouncementsOnly(next);
        loadMessages(openChannel.channelCode, next);
    };

    if (loading) {
        return <h2>Loading Channels...</h2>;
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

                    <h1>Channels</h1>

                    <button
                        onClick={() => {
                            setSelectedChannel(null);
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
                        + Create Channel
                    </button>

                </div>

                <hr />

                {!openChannel && (

                    channels.length === 0 ? (

                        <h3>No Channels Found</h3>

                    ) : (

                        channels.map(channel => (

                            <ChannelCard
                                key={channel.channelCode}
                                channel={channel}
                                onOpen={handleOpen}
                                onEdit={(ch) => {
                                    setSelectedChannel(ch);
                                    setShowForm(true);
                                }}
                                onDelete={handleDelete}
                            />

                        ))

                    )

                )}

                {openChannel && (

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

                            <h2># {openChannel.channelName}</h2>

                            <div>

                                <button
                                    onClick={toggleAnnouncementView}
                                    style={{ marginRight: "10px" }}
                                >
                                    {showAnnouncementsOnly
                                        ? "Show All Messages"
                                        : "Show Announcements"}
                                </button>

                                <button onClick={() => setOpenChannel(null)}>
                                    Back to Channels
                                </button>

                            </div>

                        </div>

                        <hr />

                        <div
                            style={{
                                maxHeight: "400px",
                                overflowY: "auto",
                                marginBottom: "20px"
                            }}
                        >

                            {messages.length === 0 ? (

                                <p>No messages yet</p>

                            ) : (

                                messages.map(message => (

                                    <div
                                        key={message.id}
                                        style={{
                                            padding: "10px",
                                            marginBottom: "10px",
                                            borderRadius: "5px",
                                            background: message.announcement
                                                ? "#fff3cd"
                                                : "#f1f1f1"
                                        }}
                                    >

                                        <strong>
                                            {message.announcement ? "📢 " : ""}
                                            {message.senderName}
                                        </strong>

                                        <p style={{ margin: "5px 0" }}>
                                            {message.content}
                                        </p>

                                        <small>
                                            {new Date(message.createdAt).toLocaleString()}
                                        </small>

                                    </div>

                                ))

                            )}

                        </div>

                        <form
                            onSubmit={handleSendMessage}
                            style={{ display: "flex", gap: "10px" }}
                        >

                            <input
                                type="text"
                                placeholder="Type a message..."
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                style={{ flex: 1, padding: "10px" }}
                            />

                            <label>

                                <input
                                    type="checkbox"
                                    checked={isAnnouncement}
                                    onChange={(e) => setIsAnnouncement(e.target.checked)}
                                />

                                Announcement

                            </label>

                            <button type="submit">Send</button>

                        </form>

                    </div>

                )}

                {showForm && (

                    <ChannelForm
                        initialData={selectedChannel}
                        teams={teams}
                        onSave={
                            selectedChannel
                                ? handleUpdateChannel
                                : handleCreateChannel
                        }
                        onCancel={() => {
                            setShowForm(false);
                            setSelectedChannel(null);
                        }}
                    />

                )}

            </div>

        </div>

    );

}

export default Channels;

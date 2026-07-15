import { useEffect, useRef, useState } from "react";

import {
    postDirectMessage,
    fetchConversation,
    readConversation,
    fetchAllUsers
} from "../Services/ChatServices";

import { createSignaling } from "../Services/signaling";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/SideBar";

function Chat() {

    const userId = Number(localStorage.getItem("userId"));

    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");

    const sigRef = useRef(null);
    const selectedUserRef = useRef(null);
    const bottomRef = useRef(null);

    useEffect(() => {

        loadUsers();

        const sig = createSignaling(() => {
            sig.subscribe(`/topic/chat/${userId}`, handleIncoming);
        });

        sigRef.current = sig;

        return () => sig.disconnect();

    }, []);

    useEffect(() => {
        selectedUserRef.current = selectedUser;
    }, [selectedUser]);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const loadUsers = async () => {
        try {
            const response = await fetchAllUsers();
            setUsers(response.data.filter(user => user.id !== userId));
        } catch (error) {
            console.error(error);
        }
    };

    const handleIncoming = (message) => {

        const current = selectedUserRef.current;

        // Only append if the open conversation is with the sender
        if (current && message.senderId === current.id) {
            setMessages(prev => [...prev, message]);
            readConversation(userId, current.id).catch(console.error);
        }
    };

    const openConversation = async (user) => {

        setSelectedUser(user);

        try {
            const response = await fetchConversation(userId, user.id);
            setMessages(response.data);
            await readConversation(userId, user.id);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSend = async (e) => {

        e.preventDefault();

        if (!newMessage.trim() || !selectedUser) return;

        try {

            const response = await postDirectMessage({
                senderId: userId,
                receiverId: selectedUser.id,
                content: newMessage
            });

            setMessages(prev => [...prev, response.data]);
            setNewMessage("");

        } catch (error) {
            console.error(error);
        }
    };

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

                <h1>Chat</h1>

                <hr />

                <div style={{ display: "flex", gap: "20px", marginTop: "20px" }}>

                    {/* User list */}
                    <div
                        style={{
                            width: "250px",
                            background: "#fff",
                            borderRadius: "10px",
                            padding: "15px",
                            boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)",
                            height: "500px",
                            overflowY: "auto"
                        }}
                    >

                        <h3>People</h3>

                        {users.length === 0 ? (

                            <p>No other users yet</p>

                        ) : (

                            users.map(user => (

                                <div
                                    key={user.id}
                                    onClick={() => openConversation(user)}
                                    style={{
                                        padding: "10px",
                                        marginBottom: "5px",
                                        borderRadius: "5px",
                                        cursor: "pointer",
                                        background:
                                            selectedUser && selectedUser.id === user.id
                                                ? "#2F2F7F"
                                                : "#f1f1f1",
                                        color:
                                            selectedUser && selectedUser.id === user.id
                                                ? "white"
                                                : "black"
                                    }}
                                >

                                    <strong>
                                        {user.firstName} {user.lastName}
                                    </strong>

                                    <div style={{ fontSize: "12px" }}>
                                        {user.jobTitle}
                                    </div>

                                </div>

                            ))

                        )}

                    </div>

                    {/* Conversation */}
                    <div
                        style={{
                            flex: 1,
                            background: "#fff",
                            borderRadius: "10px",
                            padding: "15px",
                            boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)",
                            height: "500px",
                            display: "flex",
                            flexDirection: "column"
                        }}
                    >

                        {!selectedUser ? (

                            <h3 style={{ margin: "auto" }}>
                                Select a person to start chatting
                            </h3>

                        ) : (

                            <>

                                <h3>
                                    💬 {selectedUser.firstName} {selectedUser.lastName}
                                </h3>

                                <hr />

                                <div
                                    style={{
                                        flex: 1,
                                        overflowY: "auto",
                                        marginBottom: "10px"
                                    }}
                                >

                                    {messages.length === 0 ? (

                                        <p>No messages yet - say hi!</p>

                                    ) : (

                                        messages.map(message => (

                                            <div
                                                key={message.id}
                                                style={{
                                                    display: "flex",
                                                    justifyContent:
                                                        message.senderId === userId
                                                            ? "flex-end"
                                                            : "flex-start",
                                                    marginBottom: "8px"
                                                }}
                                            >

                                                <div
                                                    style={{
                                                        maxWidth: "60%",
                                                        padding: "10px",
                                                        borderRadius: "10px",
                                                        background:
                                                            message.senderId === userId
                                                                ? "#2F2F7F"
                                                                : "#f1f1f1",
                                                        color:
                                                            message.senderId === userId
                                                                ? "white"
                                                                : "black"
                                                    }}
                                                >

                                                    <div>{message.content}</div>

                                                    <div
                                                        style={{
                                                            fontSize: "10px",
                                                            marginTop: "4px",
                                                            textAlign: "right",
                                                            opacity: 0.7
                                                        }}
                                                    >
                                                        {new Date(message.createdAt).toLocaleTimeString([], {
                                                            hour: "2-digit",
                                                            minute: "2-digit"
                                                        })}
                                                        {message.senderId === userId &&
                                                            (message.readAt ? " ✓✓" : " ✓")}
                                                    </div>

                                                </div>

                                            </div>

                                        ))

                                    )}

                                    <div ref={bottomRef} />

                                </div>

                                <form
                                    onSubmit={handleSend}
                                    style={{ display: "flex", gap: "10px" }}
                                >

                                    <input
                                        type="text"
                                        placeholder="Type a message..."
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        style={{ flex: 1, padding: "10px" }}
                                    />

                                    <button type="submit">Send</button>

                                </form>

                            </>

                        )}

                    </div>

                </div>

            </div>

        </div>

    );

}

export default Chat;

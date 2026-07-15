import { useEffect, useRef, useState } from "react";

import {
    saveGroup,
    fetchMyGroups,
    joinMember,
    dropMember,
    fetchMembers,
    postGroupMessage,
    fetchGroupMessages,
    fetchPinnedMessages,
    togglePin
} from "../Services/GroupServices";

import { fetchAllUsers } from "../Services/ChatServices";
import { createSignaling } from "../Services/signaling";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/SideBar";

function Groups() {

    const userId = Number(localStorage.getItem("userId"));

    const [groups, setGroups] = useState([]);
    const [users, setUsers] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [groupName, setGroupName] = useState("");
    const [description, setDescription] = useState("");

    const [openGroup, setOpenGroup] = useState(null);
    const [messages, setMessages] = useState([]);
    const [pinned, setPinned] = useState([]);
    const [members, setMembers] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [newMemberId, setNewMemberId] = useState("");

    const sigRef = useRef(null);
    const subRef = useRef(null);
    const bottomRef = useRef(null);

    const isAdmin = members.some(m => m.userId === userId && m.admin);

    useEffect(() => {

        loadGroups();
        loadUsers();

        const sig = createSignaling(() => {});
        sigRef.current = sig;

        return () => sig.disconnect();

    }, []);

    useEffect(() => {
        if (bottomRef.current) {
            bottomRef.current.scrollIntoView({ behavior: "smooth" });
        }
    }, [messages]);

    const loadGroups = async () => {
        try {
            const response = await fetchMyGroups(userId);
            setGroups(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const loadUsers = async () => {
        try {
            const response = await fetchAllUsers();
            setUsers(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleCreateGroup = async (e) => {

        e.preventDefault();

        try {

            await saveGroup({
                groupName,
                description,
                createdById: userId
            });

            setGroupName("");
            setDescription("");
            setShowForm(false);
            loadGroups();

        } catch (error) {
            console.error(error);
        }
    };

    const handleOpenGroup = async (group) => {

        setOpenGroup(group);

        try {

            const [messagesRes, pinnedRes, membersRes] = await Promise.all([
                fetchGroupMessages(group.groupCode),
                fetchPinnedMessages(group.groupCode),
                fetchMembers(group.groupCode)
            ]);

            setMessages(messagesRes.data);
            setPinned(pinnedRes.data);
            setMembers(membersRes.data);

        } catch (error) {
            console.error(error);
        }

        // Live subscription for this group
        if (subRef.current) subRef.current.unsubscribe();

        subRef.current = sigRef.current.subscribe(
            `/topic/group-chat/${group.groupCode}`,
            (message) => {
                if (message.senderId !== userId) {
                    setMessages(prev => [...prev, message]);
                }
            }
        );
    };

    const handleBack = () => {
        if (subRef.current) {
            subRef.current.unsubscribe();
            subRef.current = null;
        }
        setOpenGroup(null);
        loadGroups();
    };

    const handleSend = async (e) => {

        e.preventDefault();

        if (!newMessage.trim()) return;

        try {

            const response = await postGroupMessage(openGroup.groupCode, {
                senderId: userId,
                content: newMessage
            });

            setMessages(prev => [...prev, response.data]);
            setNewMessage("");

        } catch (error) {
            console.error(error);
        }
    };

    const handleAddMember = async () => {

        if (!newMemberId) return;

        try {
            await joinMember(openGroup.groupCode, Number(newMemberId), false);
            setNewMemberId("");
            const response = await fetchMembers(openGroup.groupCode);
            setMembers(response.data);
        } catch (error) {
            console.error(error);
            alert("Could not add member (maybe already in the group?)");
        }
    };

    const handleRemoveMember = async (memberUserId) => {
        try {
            await dropMember(openGroup.groupCode, memberUserId);
            const response = await fetchMembers(openGroup.groupCode);
            setMembers(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handlePin = async (message) => {
        try {
            await togglePin(message.id, !message.pinned);
            const [messagesRes, pinnedRes] = await Promise.all([
                fetchGroupMessages(openGroup.groupCode),
                fetchPinnedMessages(openGroup.groupCode)
            ]);
            setMessages(messagesRes.data);
            setPinned(pinnedRes.data);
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

                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "30px"
                    }}
                >

                    <h1>Group Chat</h1>

                    {!openGroup && (

                        <button
                            onClick={() => setShowForm(true)}
                            style={{
                                padding: "10px 20px",
                                background: "#1e0f13",
                                color: "white",
                                border: "none",
                                borderRadius: "5px",
                                cursor: "pointer"
                            }}
                        >
                            + Create Group
                        </button>

                    )}

                </div>

                <hr />

                {!openGroup && (

                    groups.length === 0 ? (

                        <h3>No Groups Found - create one!</h3>

                    ) : (

                        groups.map(group => (

                            <div
                                key={group.groupCode}
                                style={{
                                    background: "#fff",
                                    borderRadius: "10px",
                                    padding: "20px",
                                    marginBottom: "15px",
                                    boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)"
                                }}
                            >

                                <h2>👥 {group.groupName}</h2>

                                <p>{group.description}</p>

                                <p>
                                    <strong>Members : </strong>
                                    {group.memberCount}
                                    {"  |  "}
                                    <strong>Created by : </strong>
                                    {group.createdByName}
                                </p>

                                <button onClick={() => handleOpenGroup(group)}>
                                    Open
                                </button>

                            </div>

                        ))

                    )

                )}

                {openGroup && (

                    <div style={{ display: "flex", gap: "20px" }}>

                        {/* Messages */}
                        <div
                            style={{
                                flex: 1,
                                background: "#fff",
                                borderRadius: "10px",
                                padding: "15px",
                                boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)",
                                height: "550px",
                                display: "flex",
                                flexDirection: "column"
                            }}
                        >

                            <div
                                style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center"
                                }}
                            >

                                <h3>👥 {openGroup.groupName}</h3>

                                <button onClick={handleBack}>
                                    Back to Groups
                                </button>

                            </div>

                            {pinned.length > 0 && (

                                <div
                                    style={{
                                        background: "#fff3cd",
                                        borderRadius: "5px",
                                        padding: "10px",
                                        margin: "10px 0"
                                    }}
                                >

                                    <strong>📌 Pinned</strong>

                                    {pinned.map(message => (
                                        <p key={message.id} style={{ margin: "5px 0" }}>
                                            <strong>{message.senderName}:</strong> {message.content}
                                        </p>
                                    ))}

                                </div>

                            )}

                            <div
                                style={{
                                    flex: 1,
                                    overflowY: "auto",
                                    margin: "10px 0"
                                }}
                            >

                                {messages.map(message => (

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

                                            <div style={{ fontSize: "12px", fontWeight: "bold" }}>
                                                {message.senderName}
                                            </div>

                                            <div>{message.content}</div>

                                            <div
                                                style={{
                                                    fontSize: "10px",
                                                    marginTop: "4px",
                                                    textAlign: "right",
                                                    opacity: 0.7,
                                                    cursor: "pointer"
                                                }}
                                                onClick={() => handlePin(message)}
                                                title={message.pinned ? "Unpin" : "Pin"}
                                            >
                                                {new Date(message.createdAt).toLocaleTimeString([], {
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                                {" "}
                                                {message.pinned ? "📌" : "📍"}
                                            </div>

                                        </div>

                                    </div>

                                ))}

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

                        </div>

                        {/* Members panel */}
                        <div
                            style={{
                                width: "250px",
                                background: "#fff",
                                borderRadius: "10px",
                                padding: "15px",
                                boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)",
                                height: "550px",
                                overflowY: "auto"
                            }}
                        >

                            <h3>Members ({members.length})</h3>

                            {members.map(member => (

                                <div
                                    key={member.id}
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        padding: "8px",
                                        marginBottom: "5px",
                                        background: "#f1f1f1",
                                        borderRadius: "5px"
                                    }}
                                >

                                    <span>
                                        {member.userName}
                                        {member.admin ? " ⭐" : ""}
                                    </span>

                                    {isAdmin && member.userId !== userId && (

                                        <button
                                            onClick={() => handleRemoveMember(member.userId)}
                                            style={{ fontSize: "10px" }}
                                        >
                                            Remove
                                        </button>

                                    )}

                                </div>

                            ))}

                            <hr />

                            <h4>Add Member</h4>

                            <select
                                value={newMemberId}
                                onChange={(e) => setNewMemberId(e.target.value)}
                                style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
                            >

                                <option value="">Select user</option>

                                {users
                                    .filter(user => !members.some(m => m.userId === user.id))
                                    .map(user => (
                                        <option key={user.id} value={user.id}>
                                            {user.firstName} {user.lastName}
                                        </option>
                                    ))}

                            </select>

                            <button
                                onClick={handleAddMember}
                                style={{ width: "100%" }}
                            >
                                Add to Group
                            </button>

                        </div>

                    </div>

                )}

                {showForm && (

                    <div
                        style={{
                            position: "fixed",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            background: "rgba(0,0,0,0.4)",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center"
                        }}
                    >

                        <div
                            style={{
                                width: "450px",
                                background: "white",
                                borderRadius: "10px",
                                padding: "25px"
                            }}
                        >

                            <h2>Create Group</h2>

                            <form onSubmit={handleCreateGroup}>

                                <input
                                    type="text"
                                    placeholder="Group Name"
                                    value={groupName}
                                    onChange={(e) => setGroupName(e.target.value)}
                                    required
                                    style={{
                                        width: "100%",
                                        padding: "10px",
                                        marginBottom: "15px"
                                    }}
                                />

                                <textarea
                                    placeholder="Description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows="3"
                                    style={{
                                        width: "100%",
                                        padding: "10px"
                                    }}
                                />

                                <div
                                    style={{
                                        marginTop: "20px",
                                        display: "flex",
                                        justifyContent: "space-between"
                                    }}
                                >

                                    <button
                                        type="button"
                                        onClick={() => setShowForm(false)}
                                    >
                                        Cancel
                                    </button>

                                    <button type="submit">
                                        Create Group
                                    </button>

                                </div>

                            </form>

                        </div>

                    </div>

                )}

            </div>

        </div>

    );

}

export default Groups;

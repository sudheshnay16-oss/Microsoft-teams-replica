import { useState } from "react";

function MeetingForm({ initialData, onSave, onCancel }) {

    const [title, setTitle] = useState(
        initialData ? initialData.title : ""
    );
    const [description, setDescription] = useState(
        initialData ? initialData.description : ""
    );
    const [scheduledAt, setScheduledAt] = useState(
        initialData ? initialData.scheduledAt : ""
    );
    const [durationMinutes, setDurationMinutes] = useState(
        initialData ? initialData.durationMinutes : 30
    );
    const [channelCode, setChannelCode] = useState(
        initialData && initialData.channelCode ? initialData.channelCode : ""
    );

    const handleSubmit = (e) => {

        e.preventDefault();

        onSave({
            title,
            description,
            hostId: Number(localStorage.getItem("userId")),
            scheduledAt,
            durationMinutes: Number(durationMinutes),
            channelCode: channelCode || null
        });

    };

    return (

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

                <h2>
                    {initialData ? "Edit Meeting" : "Schedule Meeting"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Meeting Title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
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
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    />

                    <input
                        type="datetime-local"
                        value={scheduledAt}
                        onChange={(e) => setScheduledAt(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    />

                    <input
                        type="number"
                        placeholder="Duration (minutes)"
                        value={durationMinutes}
                        onChange={(e) => setDurationMinutes(e.target.value)}
                        min="5"
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    />

                    <input
                        type="text"
                        placeholder="Channel Code (optional)"
                        value={channelCode}
                        onChange={(e) => setChannelCode(e.target.value)}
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

                        <button type="button" onClick={onCancel}>
                            Cancel
                        </button>

                        <button type="submit">
                            {initialData ? "Update Meeting" : "Schedule Meeting"}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}

export default MeetingForm;

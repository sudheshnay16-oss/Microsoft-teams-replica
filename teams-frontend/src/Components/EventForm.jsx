import { useState } from "react";

function EventForm({ initialData, onSave, onCancel }) {

    const [title, setTitle] = useState(
        initialData ? initialData.title : ""
    );
    const [description, setDescription] = useState(
        initialData ? initialData.description : ""
    );
    const [startTime, setStartTime] = useState(
        initialData ? initialData.startTime : ""
    );
    const [endTime, setEndTime] = useState(
        initialData ? initialData.endTime : ""
    );
    const [allDay, setAllDay] = useState(
        initialData ? initialData.allDay : false
    );
    const [reminderMinutesBefore, setReminderMinutesBefore] = useState(
        initialData && initialData.reminderMinutesBefore
            ? initialData.reminderMinutesBefore
            : ""
    );

    const handleSubmit = (e) => {

        e.preventDefault();

        onSave({
            title,
            description,
            userId: Number(localStorage.getItem("userId")),
            startTime,
            endTime,
            allDay,
            reminderMinutesBefore: reminderMinutesBefore
                ? Number(reminderMinutesBefore)
                : null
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
                    {initialData ? "Edit Event" : "Create Event"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Event Title"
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

                    <label>Start Time</label>

                    <input
                        type="datetime-local"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    />

                    <label>End Time</label>

                    <input
                        type="datetime-local"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    />

                    <label style={{ display: "block", marginBottom: "15px" }}>

                        <input
                            type="checkbox"
                            checked={allDay}
                            onChange={(e) => setAllDay(e.target.checked)}
                        />

                        All Day Event

                    </label>

                    <input
                        type="number"
                        placeholder="Reminder (minutes before)"
                        value={reminderMinutesBefore}
                        onChange={(e) => setReminderMinutesBefore(e.target.value)}
                        min="0"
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
                            {initialData ? "Update Event" : "Create Event"}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}

export default EventForm;

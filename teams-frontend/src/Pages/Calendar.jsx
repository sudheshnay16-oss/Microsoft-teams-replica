import { useEffect, useState } from "react";

import {
    saveEvent,
    fetchDailyView,
    fetchWeeklyView,
    fetchMonthlyView,
    fetchReminders,
    editEvent,
    removeEvent
} from "../Services/CalendarServices";

import Navbar from "../Components/Navbar";
import Sidebar from "../Components/SideBar";
import EventForm from "../Components/EventForm";

function Calendar() {

    const userId = Number(localStorage.getItem("userId"));

    const [view, setView] = useState("daily");
    const [date, setDate] = useState(
        new Date().toISOString().split("T")[0]
    );

    const [events, setEvents] = useState([]);
    const [reminders, setReminders] = useState([]);

    const [showForm, setShowForm] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);

    useEffect(() => {
        loadEvents();
        loadReminders();
    }, [view, date]);

    const loadEvents = async () => {

        try {

            let response;

            if (view === "daily") {
                response = await fetchDailyView(userId, date);
            } else if (view === "weekly") {
                response = await fetchWeeklyView(userId, date);
            } else {
                const [year, month] = date.split("-");
                response = await fetchMonthlyView(
                    userId,
                    Number(year),
                    Number(month)
                );
            }

            setEvents(response.data);

        } catch (error) {
            console.error(error);
        }
    };

    const loadReminders = async () => {
        try {
            const response = await fetchReminders(userId);
            setReminders(response.data);
        } catch (error) {
            console.error(error);
        }
    };

    // Create Event
    const handleCreateEvent = async (event) => {
        try {
            await saveEvent(event);
            setShowForm(false);
            loadEvents();
        } catch (error) {
            console.error(error);
        }
    };

    // Update Event
    const handleUpdateEvent = async (event) => {
        try {
            await editEvent(selectedEvent.eventCode, event);
            setShowForm(false);
            setSelectedEvent(null);
            loadEvents();
        } catch (error) {
            console.error(error);
        }
    };

    // Delete Event
    const handleDelete = async (eventCode) => {

        const confirmDelete = window.confirm(
            "Are you sure you want to delete this event?"
        );

        if (!confirmDelete) return;

        try {
            await removeEvent(eventCode);
            loadEvents();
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

                    <h1>Calendar</h1>

                    <button
                        onClick={() => {
                            setSelectedEvent(null);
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
                        + Create Event
                    </button>

                </div>

                <hr />

                {reminders.length > 0 && (

                    <div
                        style={{
                            background: "#fff3cd",
                            borderRadius: "10px",
                            padding: "15px",
                            marginBottom: "20px"
                        }}
                    >

                        <h3>🔔 Reminders</h3>

                        {reminders.map(reminder => (

                            <p key={reminder.eventCode}>

                                <strong>{reminder.title}</strong>

                                {" starts at "}

                                {new Date(reminder.startTime).toLocaleString()}

                            </p>

                        ))}

                    </div>

                )}

                <div
                    style={{
                        display: "flex",
                        gap: "10px",
                        marginBottom: "20px",
                        alignItems: "center"
                    }}
                >

                    <button
                        onClick={() => setView("daily")}
                        style={{
                            background: view === "daily" ? "#2F2F7F" : "#fff",
                            color: view === "daily" ? "white" : "black",
                            padding: "8px 15px",
                            border: "1px solid #2F2F7F",
                            borderRadius: "5px",
                            cursor: "pointer"
                        }}
                    >
                        Daily
                    </button>

                    <button
                        onClick={() => setView("weekly")}
                        style={{
                            background: view === "weekly" ? "#2F2F7F" : "#fff",
                            color: view === "weekly" ? "white" : "black",
                            padding: "8px 15px",
                            border: "1px solid #2F2F7F",
                            borderRadius: "5px",
                            cursor: "pointer"
                        }}
                    >
                        Weekly
                    </button>

                    <button
                        onClick={() => setView("monthly")}
                        style={{
                            background: view === "monthly" ? "#2F2F7F" : "#fff",
                            color: view === "monthly" ? "white" : "black",
                            padding: "8px 15px",
                            border: "1px solid #2F2F7F",
                            borderRadius: "5px",
                            cursor: "pointer"
                        }}
                    >
                        Monthly
                    </button>

                    <input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                        style={{ padding: "8px", marginLeft: "20px" }}
                    />

                </div>

                {events.length === 0 ? (

                    <h3>No Events Found</h3>

                ) : (

                    events.map(event => (

                        <div
                            key={event.eventCode}
                            style={{
                                background: "#fff",
                                borderRadius: "10px",
                                padding: "20px",
                                marginBottom: "15px",
                                boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)"
                            }}
                        >

                            <h2>{event.title}</h2>

                            <p>{event.description}</p>

                            <p>

                                <strong>
                                    {event.allDay ? "All Day" : "Time"} :
                                </strong>

                                {" "}

                                {new Date(event.startTime).toLocaleString()}

                                {" - "}

                                {new Date(event.endTime).toLocaleString()}

                            </p>

                            {event.meetingCode && (

                                <p>
                                    <strong>Meeting : </strong>
                                    {event.meetingCode}
                                </p>

                            )}

                            {event.reminderMinutesBefore && (

                                <p>
                                    <strong>Reminder : </strong>
                                    {event.reminderMinutesBefore} minutes before
                                </p>

                            )}

                            <div style={{ marginTop: "15px" }}>

                                <button
                                    onClick={() => {
                                        setSelectedEvent(event);
                                        setShowForm(true);
                                    }}
                                    style={{ marginRight: "10px" }}
                                >
                                    Edit
                                </button>

                                <button
                                    onClick={() => handleDelete(event.eventCode)}
                                >
                                    Delete
                                </button>

                            </div>

                        </div>

                    ))

                )}

                {showForm && (

                    <EventForm
                        initialData={selectedEvent}
                        onSave={
                            selectedEvent
                                ? handleUpdateEvent
                                : handleCreateEvent
                        }
                        onCancel={() => {
                            setShowForm(false);
                            setSelectedEvent(null);
                        }}
                    />

                )}

            </div>

        </div>

    );

}

export default Calendar;

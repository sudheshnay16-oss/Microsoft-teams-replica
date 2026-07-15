import api from "./axios";

export const createEvent = (event) =>
    api.post("/calendar/events", event);

export const getEvent = (eventCode) =>
    api.get(`/calendar/events/${eventCode}`);

export const getEventsForUser = (userId) =>
    api.get(`/calendar/events/user/${userId}`);

export const getDailyView = (userId, date) =>
    api.get(`/calendar/events/user/${userId}/daily?date=${date}`);

export const getWeeklyView = (userId, date) =>
    api.get(`/calendar/events/user/${userId}/weekly?date=${date}`);

export const getMonthlyView = (userId, year, month) =>
    api.get(`/calendar/events/user/${userId}/monthly?year=${year}&month=${month}`);

export const getUpcomingReminders = (userId) =>
    api.get(`/calendar/events/user/${userId}/reminders`);

export const updateEvent = (eventCode, event) =>
    api.put(`/calendar/events/${eventCode}`, event);

export const deleteEvent = (eventCode) =>
    api.delete(`/calendar/events/${eventCode}`);

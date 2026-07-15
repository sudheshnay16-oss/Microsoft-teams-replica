import * as calendarApi from "../api/calendarApis";

export const saveEvent = async (event) => {
    return await calendarApi.createEvent(event);
};

export const fetchEventsForUser = async (userId) => {
    return await calendarApi.getEventsForUser(userId);
};

export const fetchDailyView = async (userId, date) => {
    return await calendarApi.getDailyView(userId, date);
};

export const fetchWeeklyView = async (userId, date) => {
    return await calendarApi.getWeeklyView(userId, date);
};

export const fetchMonthlyView = async (userId, year, month) => {
    return await calendarApi.getMonthlyView(userId, year, month);
};

export const fetchReminders = async (userId) => {
    return await calendarApi.getUpcomingReminders(userId);
};

export const editEvent = async (eventCode, event) => {
    return await calendarApi.updateEvent(eventCode, event);
};

export const removeEvent = async (eventCode) => {
    return await calendarApi.deleteEvent(eventCode);
};

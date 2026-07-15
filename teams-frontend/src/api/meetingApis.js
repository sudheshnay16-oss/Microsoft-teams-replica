import api from "./axios";

export const scheduleMeeting = (meeting) =>
    api.post("/meetings", meeting);

export const getMeetings = () => api.get("/meetings");

export const getMeeting = (meetingCode) =>
    api.get(`/meetings/${meetingCode}`);

export const updateMeeting = (meetingCode, meeting) =>
    api.put(`/meetings/${meetingCode}`, meeting);

export const startMeeting = (meetingCode) =>
    api.put(`/meetings/${meetingCode}/start`);

export const endMeeting = (meetingCode) =>
    api.put(`/meetings/${meetingCode}/end`);

export const cancelMeeting = (meetingCode) =>
    api.put(`/meetings/${meetingCode}/cancel`);

export const toggleRecording = (meetingCode, enabled) =>
    api.put(`/meetings/${meetingCode}/recording?enabled=${enabled}`);

export const setScreenShare = (meetingCode, userId) =>
    api.put(`/meetings/${meetingCode}/screen-share/${userId}`);

export const stopScreenShare = (meetingCode) =>
    api.put(`/meetings/${meetingCode}/screen-share/stop`);

export const joinMeeting = (meetingCode, userId) =>
    api.post(`/meetings/${meetingCode}/join/${userId}`);

export const leaveMeeting = (meetingCode, userId) =>
    api.put(`/meetings/${meetingCode}/leave/${userId}`);

export const updateParticipant = (meetingCode, userId, params) =>
    api.put(`/meetings/${meetingCode}/participants/${userId}`, null, { params });

export const getParticipants = (meetingCode) =>
    api.get(`/meetings/${meetingCode}/participants`);

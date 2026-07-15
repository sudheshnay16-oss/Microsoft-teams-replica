import * as meetingApi from "../api/meetingApis";

export const bookMeeting = async (meeting) => {
    return await meetingApi.scheduleMeeting(meeting);
};

export const fetchMeetings = async () => {
    return await meetingApi.getMeetings();
};

export const fetchMeeting = async (meetingCode) => {
    return await meetingApi.getMeeting(meetingCode);
};

export const editMeeting = async (meetingCode, meeting) => {
    return await meetingApi.updateMeeting(meetingCode, meeting);
};

export const beginMeeting = async (meetingCode) => {
    return await meetingApi.startMeeting(meetingCode);
};

export const finishMeeting = async (meetingCode) => {
    return await meetingApi.endMeeting(meetingCode);
};

export const dropMeeting = async (meetingCode) => {
    return await meetingApi.cancelMeeting(meetingCode);
};

export const setRecording = async (meetingCode, enabled) => {
    return await meetingApi.toggleRecording(meetingCode, enabled);
};

export const shareScreen = async (meetingCode, userId) => {
    return await meetingApi.setScreenShare(meetingCode, userId);
};

export const unshareScreen = async (meetingCode) => {
    return await meetingApi.stopScreenShare(meetingCode);
};

export const enterMeeting = async (meetingCode, userId) => {
    return await meetingApi.joinMeeting(meetingCode, userId);
};

export const exitMeeting = async (meetingCode, userId) => {
    return await meetingApi.leaveMeeting(meetingCode, userId);
};

export const changeParticipant = async (meetingCode, userId, params) => {
    return await meetingApi.updateParticipant(meetingCode, userId, params);
};

export const fetchParticipants = async (meetingCode) => {
    return await meetingApi.getParticipants(meetingCode);
};

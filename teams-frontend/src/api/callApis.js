import api from "./axios";

export const startCall = (call) =>
    api.post("/calls/start", call);

export const answerCall = (callCode) =>
    api.put(`/calls/${callCode}/answer`);

export const endCall = (callCode) =>
    api.put(`/calls/${callCode}/end`);

export const holdCall = (callCode) =>
    api.put(`/calls/${callCode}/hold`);

export const resumeCall = (callCode) =>
    api.put(`/calls/${callCode}/resume`);

export const muteCall = (callCode, userId, muted) =>
    api.put(`/calls/${callCode}/mute?userId=${userId}&muted=${muted}`);

export const transferCall = (callCode, newReceiverId) =>
    api.put(`/calls/${callCode}/transfer/${newReceiverId}`);

export const getCallHistory = (userId) =>
    api.get(`/calls/history/${userId}`);

export const getCall = (callCode) =>
    api.get(`/calls/${callCode}`);

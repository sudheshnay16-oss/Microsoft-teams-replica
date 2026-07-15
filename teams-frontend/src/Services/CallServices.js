import * as callApi from "../api/callApis";

export const beginCall = async (call) => {
    return await callApi.startCall(call);
};

export const pickCall = async (callCode) => {
    return await callApi.answerCall(callCode);
};

export const hangUp = async (callCode) => {
    return await callApi.endCall(callCode);
};

export const putOnHold = async (callCode) => {
    return await callApi.holdCall(callCode);
};

export const resumeHeldCall = async (callCode) => {
    return await callApi.resumeCall(callCode);
};

export const setMute = async (callCode, userId, muted) => {
    return await callApi.muteCall(callCode, userId, muted);
};

export const moveCall = async (callCode, newReceiverId) => {
    return await callApi.transferCall(callCode, newReceiverId);
};

export const fetchCallHistory = async (userId) => {
    return await callApi.getCallHistory(userId);
};

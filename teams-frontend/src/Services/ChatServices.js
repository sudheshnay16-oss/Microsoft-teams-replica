import * as chatApi from "../api/chatApis";

export const postDirectMessage = async (message) => {
    return await chatApi.sendDirectMessage(message);
};

export const fetchConversation = async (userId, partnerId) => {
    return await chatApi.getConversation(userId, partnerId);
};

export const fetchChatPartners = async (userId) => {
    return await chatApi.getChatPartners(userId);
};

export const readConversation = async (userId, partnerId) => {
    return await chatApi.markRead(userId, partnerId);
};

export const fetchAllUsers = async () => {
    return await chatApi.getAllUsers();
};

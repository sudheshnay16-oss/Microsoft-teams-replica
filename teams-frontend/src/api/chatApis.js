import api from "./axios";

export const sendDirectMessage = (message) =>
    api.post("/chat/send", message);

export const getConversation = (userId, partnerId) =>
    api.get(`/chat/conversation/${userId}/${partnerId}`);

export const getChatPartners = (userId) =>
    api.get(`/chat/partners/${userId}`);

export const markRead = (userId, partnerId) =>
    api.put(`/chat/read/${userId}/${partnerId}`);

export const getAllUsers = () => api.get("/users");

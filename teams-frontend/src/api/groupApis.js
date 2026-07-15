import api from "./axios";

export const createGroup = (group) =>
    api.post("/groups", group);

export const getMyGroups = (userId) =>
    api.get(`/groups/my/${userId}`);

export const getGroup = (groupCode) =>
    api.get(`/groups/${groupCode}`);

export const addMember = (groupCode, userId, admin = false) =>
    api.post(`/groups/${groupCode}/members/${userId}?admin=${admin}`);

export const removeMember = (groupCode, userId) =>
    api.delete(`/groups/${groupCode}/members/${userId}`);

export const getMembers = (groupCode) =>
    api.get(`/groups/${groupCode}/members`);

export const sendGroupMessage = (groupCode, message) =>
    api.post(`/groups/${groupCode}/messages`, message);

export const getGroupMessages = (groupCode) =>
    api.get(`/groups/${groupCode}/messages`);

export const getPinnedMessages = (groupCode) =>
    api.get(`/groups/${groupCode}/messages/pinned`);

export const pinMessage = (messageId, pinned) =>
    api.put(`/groups/messages/${messageId}/pin?pinned=${pinned}`);

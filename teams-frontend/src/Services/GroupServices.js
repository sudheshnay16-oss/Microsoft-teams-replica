import * as groupApi from "../api/groupApis";

export const saveGroup = async (group) => {
    return await groupApi.createGroup(group);
};

export const fetchMyGroups = async (userId) => {
    return await groupApi.getMyGroups(userId);
};

export const joinMember = async (groupCode, userId, admin) => {
    return await groupApi.addMember(groupCode, userId, admin);
};

export const dropMember = async (groupCode, userId) => {
    return await groupApi.removeMember(groupCode, userId);
};

export const fetchMembers = async (groupCode) => {
    return await groupApi.getMembers(groupCode);
};

export const postGroupMessage = async (groupCode, message) => {
    return await groupApi.sendGroupMessage(groupCode, message);
};

export const fetchGroupMessages = async (groupCode) => {
    return await groupApi.getGroupMessages(groupCode);
};

export const fetchPinnedMessages = async (groupCode) => {
    return await groupApi.getPinnedMessages(groupCode);
};

export const togglePin = async (messageId, pinned) => {
    return await groupApi.pinMessage(messageId, pinned);
};

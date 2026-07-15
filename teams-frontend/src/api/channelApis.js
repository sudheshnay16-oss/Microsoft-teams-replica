import api from "./axios";

export const getChannels = () => api.get("/channels");

export const getChannelsByTeam = (teamCode) =>
    api.get(`/channels/team/${teamCode}`);

export const getChannel = (channelCode) =>
    api.get(`/channels/${channelCode}`);

export const createChannel = (channel) =>
    api.post("/channels", channel);

export const updateChannel = (channelCode, channel) =>
    api.put(`/channels/${channelCode}`, channel);

export const deleteChannel = (channelCode) =>
    api.delete(`/channels/${channelCode}`);

export const getChannelMessages = (channelCode) =>
    api.get(`/channels/${channelCode}/messages`);

export const sendChannelMessage = (channelCode, message) =>
    api.post(`/channels/${channelCode}/messages`, message);

export const getChannelAnnouncements = (channelCode) =>
    api.get(`/channels/${channelCode}/announcements`);

import * as channelApi from "../api/channelApis";

export const fetchChannels = async () => {
    return await channelApi.getChannels();
};

export const fetchChannelsByTeam = async (teamCode) => {
    return await channelApi.getChannelsByTeam(teamCode);
};

export const saveChannel = async (channel) => {
    return await channelApi.createChannel(channel);
};

export const editChannel = async (channelCode, channel) => {
    return await channelApi.updateChannel(channelCode, channel);
};

export const removeChannel = async (channelCode) => {
    return await channelApi.deleteChannel(channelCode);
};

export const fetchMessages = async (channelCode) => {
    return await channelApi.getChannelMessages(channelCode);
};

export const postMessage = async (channelCode, message) => {
    return await channelApi.sendChannelMessage(channelCode, message);
};

export const fetchAnnouncements = async (channelCode) => {
    return await channelApi.getChannelAnnouncements(channelCode);
};

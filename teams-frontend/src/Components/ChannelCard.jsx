function ChannelCard({ channel, onOpen, onEdit, onDelete }) {

    return (

        <div
            style={{
                background: "#fff",
                borderRadius: "10px",
                padding: "20px",
                marginBottom: "20px",
                boxShadow: "0 2px 8px rgba(43, 17, 103, 0.1)"
            }}
        >

            <h2>{channel.channelName}</h2>

            <p>{channel.description}</p>

            <p>
                <strong>Type : </strong>
                {channel.type}
            </p>

            <p>
                <strong>Team : </strong>
                {channel.teamName} ({channel.teamCode})
            </p>

            <p>
                <strong>Channel Code : </strong>
                {channel.channelCode}
            </p>

            <div style={{ marginTop: "20px" }}>

                <button
                    onClick={() => onOpen(channel)}
                    style={{ marginRight: "10px" }}
                >
                    Open
                </button>

                <button
                    onClick={() => onEdit(channel)}
                    style={{ marginRight: "10px" }}
                >
                    Edit
                </button>

                <button onClick={() => onDelete(channel.channelCode)}>
                    Delete
                </button>

            </div>

        </div>

    );

}

export default ChannelCard;

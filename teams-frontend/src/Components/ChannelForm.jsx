import { useState } from "react";

function ChannelForm({ initialData, teams, onSave, onCancel }) {

    const [channelName, setChannelName] = useState(
        initialData ? initialData.channelName : ""
    );
    const [description, setDescription] = useState(
        initialData ? initialData.description : ""
    );
    const [type, setType] = useState(
        initialData ? initialData.type : "STANDARD"
    );
    const [teamCode, setTeamCode] = useState(
        initialData ? initialData.teamCode : ""
    );

    const handleSubmit = (e) => {

        e.preventDefault();

        onSave({
            channelName,
            description,
            type,
            teamCode
        });

    };

    return (

        <div
            style={{
                position: "fixed",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                background: "rgba(0,0,0,0.4)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
            }}
        >

            <div
                style={{
                    width: "450px",
                    background: "white",
                    borderRadius: "10px",
                    padding: "25px"
                }}
            >

                <h2>
                    {initialData ? "Edit Channel" : "Create Channel"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <input
                        type="text"
                        placeholder="Channel Name"
                        value={channelName}
                        onChange={(e) => setChannelName(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    />

                    <textarea
                        placeholder="Description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows="4"
                        required
                        style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    />

                    <select
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        style={{
                            width: "100%",
                            padding: "10px",
                            marginBottom: "15px"
                        }}
                    >
                        <option value="STANDARD">Standard</option>
                        <option value="PRIVATE">Private</option>
                        <option value="SHARED">Shared</option>
                    </select>

                    <select
                        value={teamCode}
                        onChange={(e) => setTeamCode(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "10px"
                        }}
                    >

                        <option value="">Select Team</option>

                        {teams.map(team => (
                            <option
                                key={team.teamCode}
                                value={team.teamCode}
                            >
                                {team.teamName}
                            </option>
                        ))}

                    </select>

                    <div
                        style={{
                            marginTop: "20px",
                            display: "flex",
                            justifyContent: "space-between"
                        }}
                    >

                        <button type="button" onClick={onCancel}>
                            Cancel
                        </button>

                        <button type="submit">
                            {initialData ? "Update Channel" : "Create Channel"}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}

export default ChannelForm;

import { Link } from "react-router-dom";

function Sidebar() {

    const linkStyle = { color: "white", textDecoration: "none" };

    return (

        <div
            style={{
                width: "250px",
                height: "100vh",
                background: "#2F2F7F",
                color: "white",
                padding: "20px",
                position: "fixed",
                left: 0,
                top: 0,
                overflowY: "auto"
            }}
        >

            <h2>Teams App</h2>

            <hr />

            <nav>

                <p><Link to="/dashboard" style={linkStyle}>Dashboard</Link></p>

                <p><Link to="/chat" style={linkStyle}>Chat</Link></p>

                <p><Link to="/groups" style={linkStyle}>Group Chat</Link></p>

                <p><Link to="/teams" style={linkStyle}>Teams</Link></p>

                <p><Link to="/channels" style={linkStyle}>Channels</Link></p>

                <p><Link to="/calls" style={linkStyle}>Calls</Link></p>

                <p><Link to="/meetings" style={linkStyle}>Meetings</Link></p>

                <p><Link to="/calendar" style={linkStyle}>Calendar</Link></p>

            </nav>

        </div>

    );

}

export default Sidebar;

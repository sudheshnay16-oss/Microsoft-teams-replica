import { Routes, Route } from "react-router-dom";
import Teams from "../Pages/Teams";
import Login from "../Pages/Login";
import Register from "../Pages/Register";
import Dashboard from "../Pages/Dashboard";
import Channels from "../Pages/Channels";
import Calls from "../Pages/Calls";
import Meetings from "../Pages/Meetings";
import Calendar from "../Pages/Calendar";
import Chat from "../Pages/Chat";
import Groups from "../Pages/Groups";

function AppRoutes() {

    return (

        <Routes>

            <Route path="/" element={<Login />} />

            <Route path="/register" element={<Register />} />

            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/Teams" element={<Teams />} />

            <Route path="/channels" element={<Channels />} />

            <Route path="/calls" element={<Calls />} />

            <Route path="/meetings" element={<Meetings />} />

            <Route path="/calendar" element={<Calendar />} />

            <Route path="/chat" element={<Chat />} />

            <Route path="/groups" element={<Groups />} />

        </Routes>

    );

}

export default AppRoutes;

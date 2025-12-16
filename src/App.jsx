import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard/Dashboard";
import UserList from "./pages/Users/UserList";
import UserDetail from "./pages/Users/UserDetail";
import Login from "./pages/auth/Login";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/Routes/ProtectedRoute";
import Register from "./pages/auth/Register";

// Tambahan
import TrashTypes from "./pages/Trash/TrashTypes";
import Schedules from "./pages/Schedules/ScheduleList";
import Reward from "./pages/Reward/Reward";

function App() {
  return (
    <Routes>
      {/* PUBLIC ROUTE */}
      <Route path="/login" element={<Login />} />
      <Route path="/register-admin" element={<Register />} />

      {/* PROTECTED ROUTES */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="users" element={<UserList />} />
        <Route path="users/:id" element={<UserDetail />} />
        <Route path="user-detail/:id" element={<UserDetail />} />


        {/* Trash, Schedule, Transaction */}
        <Route path="trash-types" element={<TrashTypes />} />
        <Route path="schedules" element={<Schedules />} />
        <Route path="Reward" element={<Reward />} />
      </Route>
    </Routes>
  );
}

export default App;

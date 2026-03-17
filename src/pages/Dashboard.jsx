import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Dashboard = () => {
  const { user } = useAuth();
  const role = user?.role?.toLowerCase() || "patient";

  if (role === "admin") return <Navigate to="/admin/clinic" replace />;
  if (role === "doctor") return <Navigate to="/doctor/queue" replace />;
  if (role === "receptionist") return <Navigate to="/queue" replace />;
  return <Navigate to="/appointments" replace />;
};

export default Dashboard;

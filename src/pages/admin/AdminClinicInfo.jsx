import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const AdminClinicInfo = () => {
  const { user } = useAuth();
  const [clinic, setClinic] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchClinic = async () => {
      try {
        const res = await api.get("/admin/clinic");
        setClinic(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load clinic info");
      } finally {
        setLoading(false);
      }
    };
    fetchClinic();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Loading clinic info...</p>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Clinic information</h1>
          <p>Basic details about your clinic and admin account.</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 640 }}>
        <div className="card-header">
          <h3>Clinic details</h3>
        </div>
        <div className="detail-grid">
          <div className="detail-item">
            <span className="detail-label">Clinic name</span>
            <span className="detail-value">{clinic?.name || "—"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Clinic code</span>
            <span className="detail-value">{clinic?.code || "—"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Total users</span>
            <span className="detail-value">{clinic?.userCount ?? 0}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Total appointments</span>
            <span className="detail-value">{clinic?.appointmentCount ?? 0}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Signed in email</span>
            <span className="detail-value">{user?.email || "—"}</span>
          </div>
          <div className="detail-item">
            <span className="detail-label">Role</span>
            <span className="detail-value" style={{ textTransform: "capitalize" }}>
              {user?.role || "—"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminClinicInfo;

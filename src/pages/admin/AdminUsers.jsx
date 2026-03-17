import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import PeopleIcon from "@mui/icons-material/People";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import CloseIcon from "@mui/icons-material/Close";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";

const AdminUsers = () => {
  const { user: authUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "", password: "", role: "patient" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(Array.isArray(res.data) ? res.data : res.data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!formData.name?.trim() || !formData.email?.trim() || !formData.password) {
      setFormError("Name, email and password are required");
      return;
    }
    if (formData.password.length < 6) {
      setFormError("Password must be at least 6 characters");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        role: formData.role,
      };
      if (authUser?.clinicId) payload.clinicId = authUser.clinicId;
      await api.post("/admin/users", payload);
      setShowModal(false);
      setFormData({ name: "", email: "", password: "", role: "patient" });
      await fetchUsers();
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error || (err.response?.data?.errors ? Object.values(err.response.data.errors).flat().join(" ") : null) || "Failed to create user";
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const roleBadge = (role) => {
    return <span>{role}</span>;
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div><p>Loading users...</p></div>;

  return (
    <div className="page-compact">
      <div className="page-header">
        <div>
          <h1><PeopleIcon style={{ verticalAlign: "middle", marginRight: 6, fontSize: 18 }} />User Management</h1>
          <p>{users.length} users in clinic</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <PersonAddIcon fontSize="small" /> Create User
        </button>
      </div>

      {error && <div className="alert alert-error"><WarningAmberIcon fontSize="small" /> {error}</div>}

      <div className="table-wrap table-compact">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan="3" style={{ textAlign: "center", padding: 16 }}>No users found</td></tr>
            ) : users.map((u) => (
              <tr key={u.id || u._id}>
                <td style={{ fontWeight: 500, color: "var(--text-heading)" }}>{u.name}</td>
                <td>{u.email}</td>
                <td>{roleBadge(u.role)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New User</h2>
              <button className="modal-close" onClick={() => setShowModal(false)}><CloseIcon fontSize="small" /></button>
            </div>

            {formError && <div className="alert alert-error"><WarningAmberIcon fontSize="small" /> {formError}</div>}

            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Name</label>
                <input className="form-input" placeholder="Full name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Email</label>
                <input className="form-input" type="email" placeholder="user@example.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Password</label>
                <input className="form-input" type="password" placeholder="Password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">Role</label>
                <select className="form-select" value={formData.role} onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? "Creating..." : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;

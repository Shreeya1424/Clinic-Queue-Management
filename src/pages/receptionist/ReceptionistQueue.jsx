import { useState, useEffect } from "react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

const ReceptionistQueue = () => {
  const { user } = useAuth();
  const [queue, setQueue] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(null);

  const fetchQueue = async (d) => {
    setLoading(true);
    setError("");
    try {
      let url = `/queue?date=${d}`;
      if (user?.clinicId) url += `&clinicId=${user.clinicId}`;
      const res = await api.get(url);
      const data = res.data;
      const list = Array.isArray(data) ? data : (data.queue || data.data || []);
      setQueue(list);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load queue");
      setQueue([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchQueue(date); }, [date, user?.clinicId]);

  const updateStatus = async (queueId, newStatus) => {
    setUpdating(queueId);
    try {
      await api.patch(`/queue/${queueId}`, { status: newStatus });
      await fetchQueue(date);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update status");
    } finally {
      setUpdating(null);
    }
  };

  const getStatusDisplay = (status) => {
    const s = status?.toLowerCase();
    const labels = { waiting: "Waiting", in_progress: "In Progress", "in-progress": "In Progress", done: "Done", skipped: "Skipped" };
    return <span>{labels[s] || status}</span>;
  };

  const getPatientName = (entry) => {
    return entry.patientName
      || entry.patient?.name
      || entry.appointment?.patient?.name
      || `Patient #${entry.patientId || entry.appointment?.patientId || "—"}`;
  };

  const getTimeSlot = (entry) => {
    return entry.timeSlot
      || entry.appointment?.timeSlot
      || "—";
  };

  const getActions = (entry) => {
    const s = entry.status?.toLowerCase();
    const id = entry.id || entry._id;
    const isLoading = updating === id;

    if (s === "waiting") {
      return (
        <div className="queue-actions">
          <button className="btn btn-sm btn-plain" disabled={isLoading} onClick={() => updateStatus(id, "in-progress")}>
            {isLoading ? "..." : "Start"}
          </button>
          <button className="btn btn-sm btn-plain" disabled={isLoading} onClick={() => updateStatus(id, "skipped")}>
            Skip
          </button>
        </div>
      );
    }
    if (s === "in_progress" || s === "in-progress") {
      return (
        <div className="queue-actions">
          <button className="btn btn-sm btn-plain" disabled={isLoading} onClick={() => updateStatus(id, "done")}>
            {isLoading ? "..." : "Mark Done"}
          </button>
        </div>
      );
    }
    return <span style={{ color: "#999", fontSize: "12px" }}>Completed</span>;
  };

  const counts = {
    total: queue.length,
    waiting: queue.filter((e) => e.status?.toLowerCase() === "waiting").length,
    inProgress: queue.filter((e) => ["in_progress", "in-progress"].includes(e.status?.toLowerCase())).length,
    done: queue.filter((e) => e.status?.toLowerCase() === "done").length,
    skipped: queue.filter((e) => e.status?.toLowerCase() === "skipped").length,
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Daily Queue</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div>
            <label className="form-label" style={{ marginBottom: 6, fontSize: 16, fontWeight: 500 }}>Select appointment date</label>
            <input
              type="date"
              className="form-input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={{ width: 200, padding: "10px 12px", fontSize: 16 }}
            />
          </div>
        </div>
      </div>
      <div style={{ marginBottom: 16, padding: "16px 20px", background: "#fff", border: "1px solid #ddd", borderRadius: 4, fontSize: 18, color: "#333", fontWeight: 500 }}>
        Total: {counts.total} | Waiting: {counts.waiting} | In Progress: {counts.inProgress} | Done: {counts.done}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading-screen" style={{ height: 300 }}><div className="spinner"></div></div>
      ) : queue.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"></div>
            <h3>No queue entries</h3>
            <p>No patients in the queue for {new Date(date + "T00:00:00").toLocaleDateString()}</p>
          </div>
        </div>
      ) : (
        <div className="queue-list">
          {queue.map((entry, idx) => {
            const s = entry.status?.toLowerCase();
            const isActive = s === "in_progress" || s === "in-progress";
            return (
              <div className="queue-card" key={entry.id || entry._id || idx}>
                <div className="queue-card-token">
                  <span className="token-number">#{entry.tokenNumber ?? idx + 1}</span>
                </div>
                <div className="queue-card-info">
                  <div className="queue-patient-name">{getPatientName(entry)}</div>
                  <div className="queue-meta">
                    {getTimeSlot(entry)} | {getStatusDisplay(entry.status)}
                  </div>
                </div>
                <div className="queue-card-actions">
                  {getActions(entry)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ReceptionistQueue;

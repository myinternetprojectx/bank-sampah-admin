import React, { useEffect, useState } from "react";
import {
  getAllPickupSchedules,
  addPickupSchedule,
  updatePickupSchedule,
  deletePickupSchedule,
} from "../../api/scheduleApi";
import { 
  Calendar, 
  Clock, 
  MapPin, 
  FileText, 
  Edit2, 
  Trash2, 
  Plus,
  CheckCircle,
  AlertCircle,
  XCircle
} from "lucide-react";
import "./ScheduleList.css";

export default function ScheduleList() {
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const [form, setForm] = useState({
    area: "",
    tanggal: "",
    waktuMulai: "",
    waktuSelesai: "",
    note: "",
  });

  // Load data
  const loadData = async () => {
    setLoading(true);
    try {
      const data = await getAllPickupSchedules();
      setSchedules(data);
    } catch (error) {
      console.error("Error loading schedules:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Get schedule status
  const getScheduleStatus = (date) => {
    const today = new Date();
    const scheduleDate = new Date(date);
    today.setHours(0, 0, 0, 0);
    scheduleDate.setHours(0, 0, 0, 0);
    
    if (scheduleDate.getTime() === today.getTime()) {
      return { label: "HARI INI", className: "status-active", icon: <CheckCircle /> };
    } else if (scheduleDate > today) {
      return { label: "AKAN DATANG", className: "status-upcoming", icon: <AlertCircle /> };
    } else {
      return { label: "SELESAI", className: "status-completed", icon: <XCircle /> };
    }
  };

  // Calculate duration
  const calculateDuration = (start, end) => {
    const [startHour, startMin] = start.split(":").map(Number);
    const [endHour, endMin] = end.split(":").map(Number);
    
    let hours = endHour - startHour;
    let minutes = endMin - startMin;
    
    if (minutes < 0) {
      hours -= 1;
      minutes += 60;
    }
    
    return `${hours} jam ${minutes > 0 ? `${minutes} menit` : ''}`;
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.area || !form.tanggal || !form.waktuMulai || !form.waktuSelesai) {
      alert("Semua field wajib diisi");
      return;
    }

    try {
      if (isEdit) {
        await updatePickupSchedule(selectedId, form);
        alert("Jadwal berhasil diperbarui");
      } else {
        await addPickupSchedule(form);
        alert("Jadwal berhasil ditambahkan");
      }
      resetForm();
      loadData();
    } catch (error) {
      console.error("Error saving schedule:", error);
      alert("Gagal menyimpan jadwal");
    }
  };

  // Reset form
  const resetForm = () => {
    setModalOpen(false);
    setIsEdit(false);
    setSelectedId(null);
    setForm({
      area: "",
      tanggal: "",
      waktuMulai: "",
      waktuSelesai: "",
      note: "",
    });
  };

  // Handle delete
  const handleDelete = async (id) => {
    if (!window.confirm("Hapus jadwal ini?")) return;
    try {
      await deletePickupSchedule(id);
      loadData();
    } catch (error) {
      console.error("Error deleting schedule:", error);
      alert("Gagal menghapus jadwal");
    }
  };

  // Open edit modal
  const openEdit = (schedule) => {
    setIsEdit(true);
    setSelectedId(schedule.id);
    setForm({
      area: schedule.area,
      tanggal: schedule.tanggal,
      waktuMulai: schedule.waktuMulai,
      waktuSelesai: schedule.waktuSelesai,
      note: schedule.note || "",
    });
    setModalOpen(true);
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="schedule-container">
      {/* Header */}
      <div className="schedule-header">
        <div className="header-left">
          <div className="header-icon">
            <Calendar />
          </div>
          <div>
            <h1 className="schedule-title">Manajemen Jadwal Pengambilan</h1>
            <p className="schedule-subtitle">
              Total {schedules.length} jadwal pengambilan sampah
            </p>
          </div>
        </div>
        <button
          className="add-schedule-btn"
          onClick={() => {
            resetForm();
            setModalOpen(true);
          }}
        >
          <Plus />
          <span>Tambah Jadwal Baru</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p className="loading-text">Memuat data jadwal...</p>
        </div>
      ) : schedules.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Calendar />
          </div>
          <h3 className="empty-title">Belum ada jadwal</h3>
          <p className="empty-description">
            Mulai dengan menambahkan jadwal pengambilan sampah pertama Anda
          </p>
          <button
            className="create-first-btn"
            onClick={() => {
              resetForm();
              setModalOpen(true);
            }}
          >
            Tambah Jadwal Pertama
          </button>
        </div>
      ) : (
        <div className="schedule-table-container">
          <table className="schedule-table">
            <thead>
              <tr>
                <th>Area</th>
                <th>Tanggal</th>
                <th>Waktu</th>
                <th>Catatan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {schedules.map((s) => {
                const status = getScheduleStatus(s.tanggal);
                const isToday = status.className === "status-active";
                
                return (
                  <tr key={s.id} className={isToday ? "today-schedule" : ""}>
                    {/* Area Cell */}
                    <td>
                      <div className="area-cell">
                        <div className="area-badge">
                          {s.area.charAt(0)}
                        </div>
                        <div className="area-info">
                          <div className="area-name">{s.area}</div>
                          <div className="area-code">Area Pengambilan</div>
                        </div>
                      </div>
                    </td>

                    {/* Date Cell */}
                    <td>
                      <div className="date-cell">
                        <div className="date-display">{formatDate(s.tanggal)}</div>
                        <div className={`status-badge ${status.className}`}>
                          {status.icon}
                          <span>{status.label}</span>
                        </div>
                      </div>
                    </td>

                    {/* Time Cell */}
                    <td>
                      <div className="time-cell">
                        <div className="time-icon">
                          <Clock />
                        </div>
                        <div className="time-info">
                          <div className="time-range">
                            {s.waktuMulai} - {s.waktuSelesai}
                          </div>
                          <div className="time-duration">
                            {calculateDuration(s.waktuMulai, s.waktuSelesai)}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Note Cell */}
                    <td>
                      <div className="note-cell">
                        <div className="note-content">
                          {s.note || "Tidak ada catatan"}
                        </div>
                        {s.note && (
                          <div className="note-tooltip">
                            {s.note}
                          </div>
                        )}
                      </div>
                    </td>

                    {/* Actions Cell */}
                    <td>
                      <div className="actions-buttons">
                        <button
                          className="action-btn edit"
                          onClick={() => openEdit(s)}
                          title="Edit jadwal"
                        >
                          <Edit2 />
                        </button>
                        <button
                          className="action-btn delete"
                          onClick={() => handleDelete(s.id)}
                          title="Hapus jadwal"
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className="modal-overlay" onClick={resetForm}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {isEdit ? "Edit Jadwal" : "Tambah Jadwal Baru"}
              </h2>
              <button className="modal-close" onClick={resetForm}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <form className="schedule-form" onSubmit={handleSubmit}>
                {/* Area */}
                <div className="form-group">
                  <label className="form-label required">
                    <MapPin />
                    Area Pengambilan
                  </label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Contoh: RT01, RW02, Blok A"
                    value={form.area}
                    onChange={(e) => setForm({ ...form, area: e.target.value })}
                    required
                  />
                </div>

                {/* Date */}
                <div className="form-group">
                  <label className="form-label required">
                    <Calendar />
                    Tanggal Pengambilan
                  </label>
                  <input
                    type="date"
                    className="form-input"
                    value={form.tanggal}
                    onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
                    required
                  />
                </div>

                {/* Time Row */}
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label required">
                      <Clock />
                      Waktu Mulai
                    </label>
                    <div className="time-input-wrapper">
                      <input
                        type="time"
                        className="form-input"
                        value={form.waktuMulai}
                        onChange={(e) => setForm({ ...form, waktuMulai: e.target.value })}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label required">
                      <Clock />
                      Waktu Selesai
                    </label>
                    <div className="time-input-wrapper">
                      <input
                        type="time"
                        className="form-input"
                        value={form.waktuSelesai}
                        onChange={(e) => setForm({ ...form, waktuSelesai: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Note */}
                <div className="form-group">
                  <label className="form-label">
                    <FileText />
                    Catatan (Opsional)
                  </label>
                  <textarea
                    className="form-textarea"
                    placeholder="Tambahkan catatan atau instruksi khusus..."
                    value={form.note}
                    onChange={(e) => setForm({ ...form, note: e.target.value })}
                    rows="3"
                  />
                </div>

                {/* Form Actions */}
                <div className="form-actions">
                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={resetForm}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="submit-btn"
                  >
                    {isEdit ? "Perbarui Jadwal" : "Simpan Jadwal"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
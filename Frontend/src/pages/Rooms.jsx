import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import RoomForm from '../components/RoomForm';

export default function Rooms() {
  const { isAdmin } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const loadRooms = async () => {
    try {
      const { data } = await api.get('/api/rooms');
      setRooms(Array.isArray(data) ? data : []);
      setError('');
    } catch {
      setError('Could not load rooms. Ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRooms(); }, []);

  const handleSave = async (room) => {
    try {
      if (editing) {
        await api.put(`/api/rooms/${editing.id}`, room);
      } else {
        await api.post('/api/rooms', room);
      }
      setEditing(null);
      await loadRooms();
      return true;
    } catch (err) {
      setError(err.response?.status === 403 ? 'Only warden can do this' : 'Save failed');
      return false;
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this room?')) return;
    try {
      await api.delete(`/api/rooms/${id}`);
      await loadRooms();
    } catch (err) {
      setError(err.response?.status === 403 ? 'Only warden can do this' : 'Delete failed');
    }
  };

  const filteredRooms = rooms.filter((r) => {
    if (!search) return true;
    const term = search.toLowerCase();
    return (
      (r.roomNumber && r.roomNumber.toLowerCase().includes(term)) ||
      (r.block && r.block.toLowerCase().includes(term)) ||
      (r.type && r.type.toLowerCase().includes(term)) ||
      (r.status && r.status.toLowerCase().includes(term))
    );
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2 className="page-title" style={{ margin: 0 }}>🏨 Rooms Management</h2>
        <div className="search-wrap" style={{ maxWidth: 240, width: '100%' }}>
          <input
            type="text"
            placeholder="🔍 Search rooms..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {error && <p className="error">{error}</p>}

      {isAdmin && (
        <RoomForm
          key={editing?.id ?? 'new'}
          initial={editing}
          onSave={handleSave}
          onCancel={editing ? () => setEditing(null) : null}
        />
      )}

      {loading ? (
        <div className="card">
          <div className="shimmer" style={{ marginBottom: 10 }} />
          <div className="shimmer" style={{ width: '70%', marginBottom: 10 }} />
          <div className="shimmer" style={{ width: '50%' }} />
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="card">
          <p style={{ color: '#64748b', textAlign: 'center', padding: '20px 0' }}>
            🏠 No rooms found. {isAdmin ? 'Use the form above to add one!' : ''}
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Room #</th>
                <th>Block / Wing</th>
                <th>Type</th>
                <th>Capacity</th>
                <th>Status</th>
                {isAdmin && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredRooms.map((r) => {
                const statusClass = (r.status || 'available').toLowerCase();
                return (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td><strong>{r.roomNumber}</strong></td>
                    <td>{r.block || 'Block A'}</td>
                    <td>{r.type || 'Single'}</td>
                    <td>{r.capacity || 1} Beds</td>
                    <td>
                      <span className={`status-tag ${statusClass}`}>{r.status || 'Available'}</span>
                    </td>
                    {isAdmin && (
                      <td className="row">
                        <button
                          className="secondary"
                          onClick={() => { setEditing(r); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                        >
                          ✏️ Edit
                        </button>
                        <button className="danger" onClick={() => handleDelete(r.id)}>
                          🗑️ Delete
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

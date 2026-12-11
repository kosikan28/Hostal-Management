import { useState } from 'react';

const emptyForm = { roomNumber: '', block: 'Block A', type: 'Single', capacity: 1, status: 'Available' };

export default function RoomForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(
    initial
      ? { roomNumber: initial.roomNumber || '', block: initial.block || 'Block A', type: initial.type || 'Single', capacity: initial.capacity || 1, status: initial.status || 'Available' }
      : emptyForm
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === 'capacity' ? Number(value) : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const ok = await onSave({ ...form, capacity: Number(form.capacity) || 1 });
    if (ok && !initial) setForm(emptyForm);
  };

  return (
    <form className="card room-form" onSubmit={handleSubmit}>
      <h3>{initial ? `✏️ Edit Room #${initial.roomNumber}` : '➕ Add New Room'}</h3>
      <div className="room-form-grid">
        <div>
          <label className="form-label">Room Number</label>
          <input name="roomNumber" placeholder="e.g. 101" value={form.roomNumber} onChange={handleChange} required />
        </div>
        <div>
          <label className="form-label">Block / Wing</label>
          <select name="block" value={form.block} onChange={handleChange} required>
            <option>Block A</option>
            <option>Block B</option>
            <option>Block C</option>
            <option>Block D</option>
          </select>
        </div>
        <div>
          <label className="form-label">Room Type</label>
          <select name="type" value={form.type} onChange={handleChange} required>
            <option>Single</option>
            <option>Double</option>
            <option>Triple</option>
            <option>Suite</option>
          </select>
        </div>
        <div>
          <label className="form-label">Bed Capacity</label>
          <input name="capacity" type="number" min="1" max="10" placeholder="Capacity" value={form.capacity} onChange={handleChange} required />
        </div>
        <div>
          <label className="form-label">Status</label>
          <select name="status" value={form.status} onChange={handleChange} required>
            <option>Available</option>
            <option>Occupied</option>
            <option>Maintenance</option>
          </select>
        </div>
      </div>
      <div className="row" style={{ marginTop: 8 }}>
        <button type="submit">{initial ? '💾 Update Room' : '✅ Add Room'}</button>
        {onCancel && <button type="button" className="secondary" onClick={onCancel}>✖ Cancel</button>}
      </div>
    </form>
  );
}

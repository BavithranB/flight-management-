import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../lib/supabase';
import { Plus, Edit, Trash2, Plane, Clock, MapPin, X } from 'lucide-react';
import toast from 'react-hot-toast';

const AdminFlights = () => {
  const [flights, setFlights] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingFlight, setEditingFlight] = useState(null);
  const [formData, setFormData] = useState({
    airline: '',
    flight_number: '',
    source: '',
    destination: '',
    departure_time: '',
    arrival_time: '',
    price: '',
    total_seats: '',
    available_seats: ''
  });

  const fetchFlights = async () => {
    try {
      const res = await api.get('/flights');
      setFlights(res.data);
    } catch (err) {
      toast.error('Failed to load flights');
    }
  };

  useEffect(() => {
    fetchFlights();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingFlight) {
        await api.put(`/flights/${editingFlight.id}`, formData);
        toast.success('Flight updated');
      } else {
        await api.post('/flights', formData);
        toast.success('Flight created');
      }
      setIsFormOpen(false);
      setEditingFlight(null);
      fetchFlights();
    } catch (err) {
      toast.error('Save failed');
    }
  };

  const handleEdit = (flight) => {
    setEditingFlight(flight);
    setFormData({
      ...flight,
      departure_time: new Date(flight.departure_time).toISOString().slice(0, 16),
      arrival_time: new Date(flight.arrival_time).toISOString().slice(0, 16)
    });
    setIsFormOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this flight?')) return;
    try {
      await api.delete(`/flights/${id}`);
      toast.success('Flight deleted');
      fetchFlights();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d12] pt-24 px-6 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display">Manage Flights</h1>
            <p className="text-gray-400">Add, edit, or remove flight schedules</p>
          </div>
          <button 
            onClick={() => { setIsFormOpen(true); setEditingFlight(null); }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={18} /> Add Flight
          </button>
        </header>

        {/* Flights Table */}
        <div className="glass-card rounded-3xl overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-white/5 text-gray-400 text-xs uppercase tracking-widest">
                <th className="px-6 py-4 font-bold">Flight Info</th>
                <th className="px-6 py-4 font-bold">Route</th>
                <th className="px-6 py-4 font-bold">Schedule</th>
                <th className="px-6 py-4 font-bold">Price & Seats</th>
                <th className="px-6 py-4 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {flights.map(flight => (
                <tr key={flight.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <p className="font-bold">{flight.airline}</p>
                    <p className="text-xs text-brand-cyan font-bold tracking-widest">{flight.flight_number}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-bold">{flight.source}</span>
                      <span className="text-gray-600">→</span>
                      <span className="font-bold">{flight.destination}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-400">
                    <p className="flex items-center gap-1"><Clock size={12} /> {new Date(flight.departure_time).toLocaleString()}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-brand-cyan">${flight.price}</p>
                    <p className="text-[10px] text-gray-500 uppercase font-bold">{flight.available_seats} / {flight.total_seats} Left</p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                       <button onClick={() => handleEdit(flight)} className="p-2 text-gray-400 hover:text-white transition-colors">
                          <Edit size={18} />
                       </button>
                       <button onClick={() => handleDelete(flight.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                          <Trash2 size={18} />
                       </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Flight Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsFormOpen(false)}></div>
          <div className="relative w-full max-w-2xl glass-card rounded-3xl p-8 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsFormOpen(false)} className="absolute top-4 right-4 text-gray-500 hover:text-white">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-bold mb-6">{editingFlight ? 'Edit Flight' : 'Add New Flight'}</h2>
            
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Airline</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.airline} onChange={(e) => setFormData({...formData, airline: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Flight Number</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.flight_number} onChange={(e) => setFormData({...formData, flight_number: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Source</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.source} onChange={(e) => setFormData({...formData, source: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Destination</label>
                <input required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.destination} onChange={(e) => setFormData({...formData, destination: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Departure Time</label>
                <input type="datetime-local" required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.departure_time} onChange={(e) => setFormData({...formData, departure_time: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Arrival Time</label>
                <input type="datetime-local" required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.arrival_time} onChange={(e) => setFormData({...formData, arrival_time: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Price</label>
                <input type="number" required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase">Total Seats</label>
                <input type="number" required className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4" value={formData.total_seats} onChange={(e) => setFormData({...formData, total_seats: e.target.value, available_seats: e.target.value})} />
              </div>
              
              <button type="submit" className="col-span-2 btn-primary py-4 font-bold text-lg mt-4">
                {editingFlight ? 'Update Flight' : 'Create Flight'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminFlights;

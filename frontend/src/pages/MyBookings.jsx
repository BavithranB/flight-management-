import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../lib/supabase';
import { Plane, Calendar, MapPin, XCircle, CheckCircle, Ticket, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const res = await api.get('/bookings');
      setBookings(res.data);
    } catch (err) {
      toast.error('Failed to load bookings');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await api.post(`/bookings/${bookingId}/cancel`);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Cancellation failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0d12] pt-24 px-6 pb-12">
      <Navbar />

      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">My Bookings</h1>
            <p className="text-gray-400">Manage your flight reservations and history</p>
          </div>
          <div className="p-3 bg-brand-cyan/10 rounded-2xl text-brand-cyan">
            <Ticket size={28} />
          </div>
        </header>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(i => (
              <div key={i} className="h-48 glass-card rounded-3xl animate-pulse"></div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="glass-card p-12 text-center rounded-3xl">
            <Plane size={48} className="mx-auto text-gray-600 mb-4" />
            <p className="text-gray-400 text-lg mb-4">You haven't booked any flights yet.</p>
            <a href="/search" className="btn-primary">Search Flights Now</a>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map(booking => (
              <div key={booking.id} className="glass-card overflow-hidden rounded-3xl border border-white/5">
                <div className="bg-white/5 p-4 flex items-center justify-between border-b border-white/5">
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                      booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {booking.status}
                    </span>
                    <span className="text-xs text-gray-500 font-mono">ID: {booking.id.slice(0, 8)}</span>
                  </div>
                  <div className="text-xs text-gray-400 flex items-center gap-1">
                    <Clock size={12} /> Booked on {new Date(booking.created_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="p-6 flex flex-col md:flex-row items-center gap-8">
                  {/* Flight Route */}
                  <div className="flex-1 flex items-center justify-between w-full">
                    <div className="text-center md:text-left">
                      <p className="text-2xl font-bold">{booking.flight?.source}</p>
                      <p className="text-xs text-gray-500 font-bold uppercase">{booking.flight?.airline}</p>
                    </div>

                    <div className="flex-1 flex flex-col items-center px-4">
                      <Plane size={16} className="text-brand-cyan mb-1" />
                      <div className="w-full border-t border-dashed border-white/20 h-0"></div>
                      <p className="text-[10px] text-gray-600 font-bold mt-1 uppercase">{booking.flight?.flight_number}</p>
                    </div>

                    <div className="text-center md:text-right">
                      <p className="text-2xl font-bold">{booking.flight?.destination}</p>
                      <p className="text-xs text-gray-500 font-bold uppercase">Arrival</p>
                    </div>
                  </div>

                  {/* Date & Time */}
                  <div className="flex flex-col items-center md:items-start gap-1 md:border-l border-white/10 md:pl-8 min-w-[150px]">
                    <div className="flex items-center gap-2 text-sm text-gray-300">
                      <Calendar size={14} className="text-brand-cyan" />
                      {new Date(booking.flight?.departure_time).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-400">
                      <span className="font-bold text-white">
                        {new Date(booking.flight?.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="w-full md:w-auto">
                    {booking.status === 'confirmed' ? (
                      <button 
                        onClick={() => handleCancel(booking.id)}
                        className="w-full md:w-auto px-6 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/20 transition-all font-bold flex items-center justify-center gap-2"
                      >
                        <XCircle size={18} /> Cancel
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 text-gray-600 font-bold uppercase text-xs italic">
                        <XCircle size={18} /> No longer active
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;

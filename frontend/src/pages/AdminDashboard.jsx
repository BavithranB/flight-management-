import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../lib/supabase';
import { Plane, Ticket, Users, TrendingUp, Settings, Plus, Edit, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ flights: 0, bookings: 0, totalRevenue: 0 });
  const [recentBookings, setRecentBookings] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const flightsRes = await api.get('/flights');
        const bookingsRes = await api.get('/bookings/all');
        
        const confirmedBookings = bookingsRes.data.filter(b => b.status === 'confirmed');
        const revenue = confirmedBookings.reduce((acc, b) => acc + (b.flight?.price || 0), 0);
        
        setStats({
          flights: flightsRes.data.length,
          bookings: bookingsRes.data.length,
          totalRevenue: revenue
        });
        
        setRecentBookings(bookingsRes.data.slice(0, 5));
      } catch (err) {
        toast.error('Failed to load admin data');
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-[#0d0d12] pt-24 px-6 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-400">System overview and data management</p>
          </div>
          <div className="flex gap-4">
             <Link to="/admin/flights" className="btn-primary flex items-center gap-2">
                <Settings size={18} /> Manage Flights
             </Link>
          </div>
        </header>

        {/* Admin Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="glass-card p-6 rounded-2xl">
            <p className="text-gray-400 text-sm font-bold uppercase mb-2">Total Flights</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{stats.flights}</span>
              <Plane className="text-brand-cyan" size={24} />
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl">
            <p className="text-gray-400 text-sm font-bold uppercase mb-2">Total Bookings</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">{stats.bookings}</span>
              <Ticket className="text-brand-blue" size={24} />
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl">
            <p className="text-gray-400 text-sm font-bold uppercase mb-2">Revenue</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold text-green-400">${stats.totalRevenue.toLocaleString()}</span>
              <TrendingUp className="text-green-500" size={24} />
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl">
            <p className="text-gray-400 text-sm font-bold uppercase mb-2">System Users</p>
            <div className="flex items-center justify-between">
              <span className="text-3xl font-bold">Verified</span>
              <Users className="text-brand-indigo" size={24} />
            </div>
          </div>
        </div>

        {/* Global Bookings Table */}
        <section className="glass-card rounded-3xl overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
             <h3 className="text-xl font-bold">Global Bookings</h3>
             <span className="text-xs text-gray-400">Latest activity</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/5 text-gray-400 text-xs uppercase tracking-widest">
                  <th className="px-6 py-4 font-bold">User</th>
                  <th className="px-6 py-4 font-bold">Flight</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold">Date</th>
                  <th className="px-6 py-4 font-bold text-right">Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentBookings.map(booking => (
                  <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4">
                       <p className="font-bold text-sm">{booking.user_id.slice(0, 8)}</p>
                       <p className="text-xs text-gray-500">System User</p>
                    </td>
                    <td className="px-6 py-4">
                       <p className="font-bold text-sm tracking-tight">{booking.flight?.flight_number}</p>
                       <p className="text-xs text-gray-500">{booking.flight?.source} → {booking.flight?.destination}</p>
                    </td>
                    <td className="px-6 py-4">
                       <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                         booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-500'
                       }`}>
                         {booking.status}
                       </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-400">
                       {new Date(booking.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right font-bold text-brand-cyan">
                       ${booking.flight?.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;

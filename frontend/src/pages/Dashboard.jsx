import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/supabase';
import { Plane, Calendar, MapPin, ArrowRight, TrendingUp, Users, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { profile, user } = useAuth();
  const [featuredFlights, setFeaturedFlights] = useState([]);
  const [stats, setStats] = useState({ bookings: 0, flights: 0 });
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')?.[0] ||
    'Traveler';

  useEffect(() => {
    const fetchData = async () => {
      try {
        const flightsRes = await api.get('/flights');
        setFeaturedFlights(flightsRes.data.slice(0, 3));
        
        const bookingsRes = await api.get('/bookings');
        setStats({
          bookings: bookingsRes.data.length,
          flights: flightsRes.data.length
        });
      } catch (err) {
        console.error(err);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-[#0d0d12] pt-24 px-6 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto space-y-12">
        {/* Welcome Hero */}
        <header className="animate-fade-in">
          <h2 className="text-gray-400 text-lg font-medium mb-1">Welcome back,</h2>
          <h1 className="text-5xl font-bold text-white tracking-tight">
            Hello, <span className="text-brand-cyan">{displayName}</span>
          </h1>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-brand-cyan/10 rounded-xl text-brand-cyan">
              <Plane size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Active Bookings</p>
              <p className="text-2xl font-bold">{stats.bookings}</p>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-brand-blue/10 rounded-xl text-brand-blue">
              <TrendingUp size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Available Flights</p>
              <p className="text-2xl font-bold">{stats.flights}</p>
            </div>
          </div>
          <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
            <div className="p-3 bg-brand-indigo/10 rounded-xl text-brand-indigo">
              <Users size={24} />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Status</p>
              <p className="text-2xl font-bold capitalize">{profile?.role}</p>
            </div>
          </div>
        </div>

        {/* Featured Flights Header */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <Plane className="text-brand-cyan" /> Featured Flights
            </h3>
            <Link to="/search" className="text-brand-cyan hover:underline flex items-center gap-1">
              View all <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {featuredFlights.map((flight) => (
              <div key={flight.id} className="glass-card rounded-3xl overflow-hidden group">
                <div className="h-40 bg-gradient-to-br from-brand-blue/20 to-brand-indigo/30 relative flex items-center justify-center">
                   <div className="absolute top-4 right-4 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-brand-cyan">
                      ${flight.price}
                   </div>
                   <Plane size={64} className="text-white/10 group-hover:scale-110 transition-transform duration-500" />
                   <div className="absolute bottom-4 left-6">
                      <p className="text-xs text-brand-cyan font-bold uppercase tracking-wider">{flight.airline}</p>
                      <p className="text-lg font-bold">{flight.flight_number}</p>
                   </div>
                </div>
                <div className="p-6 space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex flex-col gap-1 text-center flex-1">
                      <span className="text-gray-400">Departure</span>
                      <span className="font-bold">{flight.source}</span>
                    </div>
                    <div className="flex flex-col items-center flex-1">
                      <div className="w-full border-t border-dashed border-white/20 h-0 relative my-2">
                         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/10 p-1 rounded-full">
                            <Plane size={12} className="text-brand-cyan" />
                         </div>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 text-center flex-1">
                      <span className="text-gray-400">Arrival</span>
                      <span className="font-bold">{flight.destination}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-gray-400 pt-2">
                    <Calendar size={16} />
                    {new Date(flight.departure_time).toLocaleDateString()}
                  </div>

                  <Link 
                    to={`/search?id=${flight.id}`}
                    className="block w-full text-center py-3 rounded-xl bg-white/5 hover:bg-brand-cyan hover:text-white font-bold transition-all"
                  >
                    Quick Book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Big CTA */}
        <div className="glass rounded-3xl p-12 text-center space-y-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-brand-cyan/5 to-brand-blue/5 pointer-events-none"></div>
          <h2 className="text-4xl font-bold">Ready for your next adventure?</h2>
          <p className="text-gray-400 max-w-xl mx-auto text-lg">
            Explore thousands of flights at competitive prices. Reliable booking, atomic seat management, and premium service.
          </p>
          <Link 
            to="/search"
            className="inline-flex items-center gap-2 bg-gradient-to-r from-brand-cyan to-brand-blue px-10 py-4 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-brand-blue/30 transition-all active:scale-95"
          >
            Start Searching <Search size={20} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

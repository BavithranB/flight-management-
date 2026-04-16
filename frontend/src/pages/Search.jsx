import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import { api } from '../lib/supabase';
import { Search as SearchIcon, Plane, MapPin, Calendar, Filter, ArrowRight, User } from 'lucide-react';
import PaymentModal from '../components/PaymentModal';
import toast from 'react-hot-toast';

const Search = () => {
  const [flights, setFlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useState({
    source: '',
    destination: '',
    min_price: '',
    max_price: ''
  });
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState(null);
  const [isBooking, setIsBooking] = useState(false);

  const fetchFlights = async () => {
    setLoading(true);
    try {
      // Clean up parameters: remove empty strings for numeric fields
      const params = { ...searchParams };
      if (!params.min_price) delete params.min_price;
      if (!params.max_price) delete params.max_price;
      if (!params.source.trim()) delete params.source;
      if (!params.destination.trim()) delete params.destination;

      const res = await api.get('/flights/', { params });
      setFlights(res.data);
    } catch (err) {
      toast.error('Failed to load flights');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchFlights();
  }, []);

  const handleBookClick = (flight) => {
    setSelectedFlight(flight);
    setIsModalOpen(true);
  };

  const confirmBooking = async () => {
    setIsBooking(true);
    try {
      await api.post('/bookings', { flight_id: selectedFlight.id });
      toast.success('Successfully booked flight!');
      setIsModalOpen(false);
      fetchFlights(); // Refresh seat counts
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Booking failed');
    }
    setIsBooking(false);
  };

  return (
    <div className="min-h-screen bg-[#0d0d12] pt-24 px-6 pb-12">
      <Navbar />

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Filters Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="glass-card p-6 rounded-3xl sticky top-28">
            <h3 className="text-xl font-bold flex items-center gap-2 mb-6">
              <Filter size={20} className="text-brand-cyan" /> Filters
            </h3>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-gray-500 font-bold uppercase">From</label>
                <input 
                  type="text" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:border-brand-cyan outline-none" 
                  placeholder="Source City"
                  value={searchParams.source}
                  onChange={(e) => setSearchParams({...searchParams, source: e.target.value})}
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-gray-500 font-bold uppercase">To</label>
                <input 
                  type="text" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:border-brand-cyan outline-none" 
                  placeholder="Destination City"
                  value={searchParams.destination}
                  onChange={(e) => setSearchParams({...searchParams, destination: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs text-gray-500 font-bold uppercase">Min Price</label>
                  <input 
                    type="number" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:border-brand-cyan outline-none" 
                    placeholder="0"
                    value={searchParams.min_price}
                    onChange={(e) => setSearchParams({...searchParams, min_price: e.target.value})}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-gray-500 font-bold uppercase">Max Price</label>
                  <input 
                    type="number" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2 px-3 focus:border-brand-cyan outline-none" 
                    placeholder="1000"
                    value={searchParams.max_price}
                    onChange={(e) => setSearchParams({...searchParams, max_price: e.target.value})}
                  />
                </div>
              </div>
              
              <button 
                onClick={fetchFlights}
                className="w-full bg-brand-cyan text-white font-bold py-3 rounded-xl mt-4 flex items-center justify-center gap-2 hover:bg-brand-blue transition-all"
              >
                <SearchIcon size={18} /> Search Flights
              </button>
            </div>
          </div>
        </aside>

        {/* Results Main Area */}
        <main className="lg:col-span-3 space-y-6">
          <h2 className="text-2xl font-bold">Available Flights ({flights.length})</h2>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-40 glass-card rounded-3xl animate-pulse"></div>
              ))}
            </div>
          ) : flights.length === 0 ? (
            <div className="glass-card p-12 text-center rounded-3xl">
              <Plane size={48} className="mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400">No flights found matching your criteria.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {flights.map(flight => (
                <div key={flight.id} className="glass-card p-6 rounded-3xl flex flex-col md:flex-row items-center gap-8 group">
                  {/* Airline Info */}
                  <div className="flex md:flex-col items-center md:items-start gap-4 md:w-48 border-b md:border-b-0 md:border-r border-white/10 pb-4 md:pb-0 md:pr-4">
                    <div className="p-3 bg-brand-cyan/20 rounded-2xl">
                      <Plane size={24} className="text-brand-cyan" />
                    </div>
                    <div>
                      <p className="font-bold text-lg">{flight.airline}</p>
                      <p className="text-xs text-brand-cyan font-bold tracking-widest">{flight.flight_number}</p>
                    </div>
                  </div>

                  {/* Route Info */}
                  <div className="flex-1 flex items-center justify-between w-full px-4">
                    <div className="text-center md:text-left">
                      <p className="text-3xl font-bold tracking-tight">{flight.source}</p>
                      <p className="text-xs text-gray-500 uppercase font-bold">Departure</p>
                      <p className="text-sm mt-1">{new Date(flight.departure_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>

                    <div className="flex-1 flex flex-col items-center px-4 max-w-[150px]">
                      <span className="text-[10px] text-gray-600 font-bold uppercase mb-1">Non-stop</span>
                      <div className="w-full border-t border-dashed border-white/20 h-0 relative">
                        <ArrowRight size={16} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-cyan opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <span className="text-[10px] text-gray-600 font-bold uppercase mt-1">2h 30m</span>
                    </div>

                    <div className="text-center md:text-right">
                      <p className="text-3xl font-bold tracking-tight">{flight.destination}</p>
                      <p className="text-xs text-gray-500 uppercase font-bold">Arrival</p>
                      <p className="text-sm mt-1">{new Date(flight.arrival_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                  </div>

                  {/* Price & Action */}
                  <div className="flex md:flex-col items-center md:items-end gap-6 md:w-48 md:border-l border-white/10 md:pl-8">
                    <div className="text-right">
                      <p className="text-gray-400 text-xs">Starting from</p>
                      <p className="text-3xl font-bold text-brand-cyan">${flight.price}</p>
                      <p className="text-[10px] font-bold text-gray-500 uppercase">{flight.available_seats} Seats left</p>
                    </div>
                    <button 
                      onClick={() => handleBookClick(flight)}
                      disabled={flight.available_seats <= 0}
                      className={`px-8 py-3 rounded-xl font-bold transition-all active:scale-95 ${
                        flight.available_seats > 0 
                        ? 'bg-white text-black hover:bg-brand-cyan hover:text-white' 
                        : 'bg-red-900/20 text-red-500 border border-red-500/20 cursor-not-allowed'
                      }`}
                    >
                      {flight.available_seats > 0 ? 'Book Now' : 'Sold Out'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      <PaymentModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        flight={selectedFlight}
        onConfirm={confirmBooking}
        loading={isBooking}
      />
    </div>
  );
};

export default Search;

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Plane, LayoutDashboard, Search, Ticket, LogOut, Settings } from 'lucide-react';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const location = useLocation();
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    const { error } = await logout();
    if (error) {
      toast.error('Logout failed. Please try again.');
      setIsLoggingOut(false);
      return;
    }

    toast.success('Logged out successfully');
    // Hard redirect avoids any stale in-memory auth/route state.
    window.location.replace('/login');
  };

  const navLinks = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, role: 'user' },
    { name: 'Search Flights', path: '/search', icon: Search, role: 'user' },
    { name: 'My Bookings', path: '/my-bookings', icon: Ticket, role: 'user' },
    { name: 'Admin Panel', path: '/admin', icon: Settings, role: 'admin' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/10 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="flex items-center gap-2 text-2xl font-bold bg-gradient-to-r from-brand-cyan to-brand-blue bg-clip-text text-transparent">
        <Plane className="text-brand-cyan rotate-45" size={28} />
        SkyFlow
      </Link>

      <div className="flex items-center gap-6">
        {navLinks.map((link) => {
          if (link.role === 'admin' && !isAdmin) return null;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-2 transition-all duration-200 ${
                isActive ? 'text-brand-cyan font-semibold' : 'text-gray-400 hover:text-white'
              }`}
            >
              <link.icon size={18} />
              {link.name}
            </Link>
          );
        })}
      </div>

      <div className="flex items-center gap-4">
        <span className="text-sm text-gray-400 border-r border-white/10 pr-4 mr-2">
          {user?.email}
        </span>
        <button
          type="button"
          onClick={handleLogout}
          disabled={isLoggingOut}
          className="p-2 rounded-full hover:bg-white/5 text-gray-400 hover:text-red-400 transition-colors"
          title={isLoggingOut ? 'Logging out...' : 'Logout'}
        >
          <LogOut size={20} />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;

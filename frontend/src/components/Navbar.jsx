import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Search, ChefHat, User, Sparkles } from 'lucide-react';
import './Navbar.css';


function Navbar({ isAnime }) {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { path: '/', label: 'Landing', icon: Sparkles },
    { path: '/home', label: 'Home', icon: Home },
    { path: '/search', label: 'Explore', icon: Search },
    { path: '/admin', label: 'Admin', icon: User },
  ];

  return (
    <div className={`floating-navbar-container ${isAnime ? 'anime-nav' : ''}`}>
      <nav className="floating-pill-nav">
        {/* Brand Logo */}
        <Link to="/" className="floating-logo">
          <div className="logo-icon-glow">
            <ChefHat size={16} className="logo-chef-icon" />
          </div>
          <span className="logo-brand">Flamer & Chef</span>
        </Link>

        {/* Floating Dock Navigation */}
        <div className="floating-dock">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPath === item.path;

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`dock-item ${isActive ? 'active' : ''}`}
                title={item.label}
              >
                <Icon size={18} className="dock-icon" />
                <span className="dock-label">{item.label}</span>
                {isActive && (
                  <motion.div
                    className="active-indicator-pill"
                    layoutId="activeDockIndicator"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default Navbar;

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <Link className="brand" to="/dashboard">
        SplitWise
      </Link>

      <div className="nav-right">
        <span className="nav-user">{user?.name}</span>
        <button type="button" onClick={handleLogout} className="btn btn-outline">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;

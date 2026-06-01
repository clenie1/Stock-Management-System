import React, { useState, useEffect } from 'react';
import Login from './Components/Login';
import Dashboard from './Components/Dashboard';
import Create_account from './Components/Create_account';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [page, setPage] = useState('Login');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetch('http://localhost:5000/api/check-auth', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) {
          setIsLoggedIn(true);
          setPage('Dashboard');
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem('username');
        }
      })
      .catch(() => {});
    }
  }, []);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setPage('Dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setIsLoggedIn(false);
    setPage('Login');
  };

  if (page === 'Create_account') {
    return <Create_account setPage={setPage} />;
  }

  if (!isLoggedIn) {
    return <Login onLogin={handleLogin} setPage={setPage} />;
  }

  return <Dashboard onLogout={handleLogout} />;
}

export default App;
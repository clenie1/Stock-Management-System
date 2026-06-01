import React, { useState } from "react";

function Logout({ onLogout }) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      await fetch("http://localhost:5000/api/logout", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      // Clear local storage
      localStorage.removeItem("username");
      localStorage.removeItem("token");
      
      // Call parent logout
      if (onLogout) {
        onLogout();
      }
      
    } catch (error) {
      console.error("Logout error:", error);
      // Still logout locally
      localStorage.removeItem("username");
      localStorage.removeItem("token");
      if (onLogout) {
        onLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <button 
      onClick={handleLogout} 
      disabled={loading}
      className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-lg transition-all duration-300 flex items-center space-x-2 font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
      ) : (
        <span>🚪</span>
      )}
      <span>{loading ? 'Logging out...' : 'Logout'}</span>
    </button>
  );
}

export default Logout;
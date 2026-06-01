import React, { useState } from "react";
import Home from "./Home";
import Product from "./Product";
import Warehouse from "./Warehouse";
import Transaction from "./Transaction";
import Reports from "./Reports";
import Logout from "./Logout";

function Dashboard({ onLogout }) {
  const [activePage, setActivePage] = useState("Home");
  const username = localStorage.getItem("username") || "User";

  const menuItems = [
    { name: "Home", icon: "🏠", component: Home, color: "from-blue-500 to-blue-600" },
    { name: "Product", icon: "📦", component: Product, color: "from-green-500 to-green-600" },
    { name: "Warehouse", icon: "🏭", component: Warehouse, color: "from-purple-500 to-purple-600" },
    { name: "Transaction", icon: "🔄", component: Transaction, color: "from-orange-500 to-orange-600" },
    { name: "Reports", icon: "📊", component: Reports, color: "from-red-500 to-red-600" }
  ];

  const renderPage = () => {
    const activeItem = menuItems.find(item => item.name === activePage);
    const Component = activeItem ? activeItem.component : Home;
    return <Component />;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Navigation Bar */}
      <nav className="bg-gradient-to-r from-gray-900 to-gray-800 text-white shadow-2xl sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3 group cursor-pointer">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-lg flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110">
                <span className="text-white text-xl">📦</span>
              </div>
              <div>
                <span className="font-bold text-xl tracking-tight">Stock Management System</span>
                <p className="text-xs text-gray-400">Inventory Control Platform</p>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="flex space-x-1">
              {menuItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => setActivePage(item.name)}
                  className={`px-5 py-2 rounded-lg transition-all duration-300 flex items-center space-x-2 font-medium
                    ${activePage === item.name 
                      ? `bg-gradient-to-r ${item.color} shadow-lg transform scale-105` 
                      : 'hover:bg-gray-700 hover:scale-105'}`}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>

            {/* User Info and Logout */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-gray-700 px-3 py-1 rounded-full">
                <span className="text-xl">👤</span>
                <span className="text-sm font-medium">{username}</span>
              </div>
              <Logout onLogout={onLogout} />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <div className="animate-fadeIn">
          {renderPage()}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out;
        }
      `}</style>
    </div>
  );
}

export default Dashboard;
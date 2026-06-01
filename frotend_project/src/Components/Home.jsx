import React, { useState, useEffect } from "react";
import { FaBox, FaWarehouse, FaExchangeAlt, FaDollarSign, FaExclamationTriangle, FaArrowRight, FaTruck, FaChartLine } from 'react-icons/fa';

function Home() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalWarehouses: 0,
    totalTransactions: 0,
    totalStockValue: 0,
    lowStockItems: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    fetchDashboardData();
    fetchRecentTransactions();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/dashboard/stats", {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setStats(data);
    } catch (error) {
      console.error("Error fetching stats:", error);
    }
  };

  const fetchRecentTransactions = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/transactions", {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setRecentTransactions(Array.isArray(data) ? data.slice(0, 5) : []);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  const getTransactionTypeBadge = (type) => {
    return type === 'IN' 
      ? <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-300">📥 IN</span>
      : <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-300">📤 OUT</span>;
  };

  const statCards = [
    { title: "Total Products", value: stats.totalProducts, icon: FaBox, color: "blue", gradient: "from-blue-500 to-blue-600", change: "+12%" },
    { title: "Total Warehouses", value: stats.totalWarehouses, icon: FaWarehouse, color: "green", gradient: "from-green-500 to-green-600", change: "+5%" },
    { title: "Total Transactions", value: stats.totalTransactions, icon: FaExchangeAlt, color: "purple", gradient: "from-purple-500 to-purple-600", change: "+23%" },
    { title: "Stock Value", value: `$${stats.totalStockValue.toLocaleString()}`, icon: FaDollarSign, color: "orange", gradient: "from-orange-500 to-orange-600", change: "+8%" },
    { title: "Low Stock Items", value: stats.lowStockItems, icon: FaExclamationTriangle, color: "red", gradient: "from-red-500 to-red-600", change: stats.lowStockItems > 0 ? "-3%" : "0%" }
  ];

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent"></div>
          <p className="mt-4 text-gray-600 font-medium">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="relative overflow-hidden bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700 rounded-2xl shadow-xl p-8 text-white">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-10 rounded-full -mr-32 -mt-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white opacity-10 rounded-full -ml-24 -mb-24"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">Welcome Back! 👋</h1>
          <p className="text-blue-100 text-lg">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
          <p className="text-blue-100 mt-2">Here's what's happening with your inventory today.</p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className={`bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-xl`}>
              <div className={`bg-gradient-to-r ${card.gradient} p-4`}>
                <Icon className="text-white text-3xl" />
              </div>
              <div className="p-4">
                <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">{card.title}</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">{card.value}</p>
                <p className={`text-xs mt-2 ${card.change.startsWith('+') ? 'text-green-500' : 'text-red-500'}`}>
                  {card.change} from last month
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white">Recent Transactions</h2>
              <p className="text-gray-400 text-sm mt-1">Latest 5 stock movement records</p>
            </div>
            <FaExchangeAlt className="text-gray-400 text-3xl" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Warehouse</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Quantity</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((transaction, idx) => (
                  <tr key={transaction.transactionId} className="hover:bg-gray-50 transition duration-200">
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{transaction.productName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{transaction.warehouseName}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{new Date(transaction.transactionDate).toLocaleDateString()}</td>
                    <td className="px-6 py-4 text-sm text-right font-semibold text-gray-700">{transaction.quantityMoved}</td>
                    <td className="px-6 py-4">{getTransactionTypeBadge(transaction.transactionType)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    <FaExchangeAlt className="mx-auto text-4xl text-gray-300 mb-3" />
                    No transaction records found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="group bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <FaBox className="text-4xl mb-3 opacity-80" />
              <h3 className="text-xl font-bold">Add Product</h3>
              <p className="text-green-100 text-sm mt-1">Register new product</p>
            </div>
            <FaArrowRight className="text-3xl opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-2 transition-all" />
          </div>
        </div>
        
        <div className="group bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <FaExchangeAlt className="text-4xl mb-3 opacity-80" />
              <h3 className="text-xl font-bold">Record Transaction</h3>
              <p className="text-blue-100 text-sm mt-1">Stock in or out</p>
            </div>
            <FaArrowRight className="text-3xl opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-2 transition-all" />
          </div>
        </div>
        
        <div className="group bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white cursor-pointer transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <FaChartLine className="text-4xl mb-3 opacity-80" />
              <h3 className="text-xl font-bold">Generate Report</h3>
              <p className="text-purple-100 text-sm mt-1">View analytics</p>
            </div>
            <FaArrowRight className="text-3xl opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-2 transition-all" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Home;
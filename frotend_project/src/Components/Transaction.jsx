import React, { useState, useEffect } from "react";
import { FaExchangeAlt, FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaCalendar, FaBox, FaWarehouse, FaArrowUp, FaArrowDown } from 'react-icons/fa';

function Transaction() {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [formData, setFormData] = useState({
    productCode: "",
    warehouseCode: "",
    transactionDate: new Date().toISOString().split('T')[0],
    quantityMoved: "",
    transactionType: "IN"
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    fetchTransactions();
    fetchProducts();
    fetchWarehouses();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/transactions", {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setTransactions(data);
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/products", {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  const fetchWarehouses = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/warehouses", {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setWarehouses(data);
    } catch (error) {
      console.error("Error fetching warehouses:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `http://localhost:5000/api/transactions/${editingId}` : "http://localhost:5000/api/transactions";
      const method = editingId ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method: method,
        headers: { 
          "Content-Type": "application/json",
          'Authorization': `Bearer ${getToken()}`
        },
        body: JSON.stringify(formData),
      });
      
      if (response.ok) {
        setMessage({ text: editingId ? "Transaction updated successfully!" : "Transaction added successfully!", type: "success" });
        resetForm();
        fetchTransactions();
        fetchProducts();
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } else {
        const error = await response.json();
        setMessage({ text: error.error || "Operation failed", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Error saving transaction", type: "error" });
    }
  };

  const handleEdit = (transaction) => {
    setFormData({
      productCode: transaction.productCode,
      warehouseCode: transaction.warehouseCode,
      transactionDate: transaction.transactionDate.split('T')[0],
      quantityMoved: transaction.quantityMoved,
      transactionType: transaction.transactionType
    });
    setEditingId(transaction.transactionId);
  };

  const handleDelete = async (transactionId) => {
    if (window.confirm("⚠️ Delete this transaction? This will reverse the stock change.")) {
      try {
        const response = await fetch(`http://localhost:5000/api/transactions/${transactionId}`, {
          method: "DELETE",
          headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        if (response.ok) {
          setMessage({ text: "Transaction deleted successfully!", type: "success" });
          fetchTransactions();
          fetchProducts();
          setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        }
      } catch (error) {
        setMessage({ text: "Error deleting transaction", type: "error" });
      }
    }
  };

  const resetForm = () => {
    setFormData({
      productCode: "",
      warehouseCode: "",
      transactionDate: new Date().toISOString().split('T')[0],
      quantityMoved: "",
      transactionType: "IN"
    });
    setEditingId(null);
  };

  const getTransactionTypeBadge = (type) => {
    return type === 'IN' 
      ? <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-700 border border-green-300 inline-flex items-center gap-1"><FaArrowUp size={10} /> IN</span>
      : <span className="px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-700 border border-red-300 inline-flex items-center gap-1"><FaArrowDown size={10} /> OUT</span>;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">Transaction Management</h1>
          <p className="text-gray-500 mt-1">Track stock movements in real-time</p>
        </div>
        <div className="bg-orange-100 rounded-full px-4 py-2">
          <FaExchangeAlt className="inline mr-2 text-orange-600" />
          <span className="font-semibold text-orange-600">{transactions.length} Total Transactions</span>
        </div>
      </div>
      
      {message.text && (
        <div className={`p-4 rounded-lg mb-4 flex items-center gap-2 ${
          message.type === 'success' 
            ? 'bg-green-100 border border-green-400 text-green-700' 
            : 'bg-red-100 border border-red-400 text-red-700'
        }`}>
          {message.type === 'success' ? '✅' : '❌'}
          {message.text}
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center gap-2 mb-6">
          <div className={`w-1 h-8 rounded-full ${editingId ? 'bg-yellow-500' : 'bg-orange-500'}`}></div>
          <h2 className="text-xl font-bold text-gray-800">
            {editingId ? '✏️ Edit Transaction' : '➕ Add New Transaction'}
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="relative">
            <FaBox className="absolute left-3 top-3 text-gray-400" />
            <select 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none bg-white" 
              value={formData.productCode} 
              onChange={(e) => setFormData({ ...formData, productCode: e.target.value })} 
              required
            >
              <option value="">Select Product</option>
              {products.map(p => (
                <option key={p.productCode} value={p.productCode}>
                  {p.productCode} - {p.productName} (Stock: {p.quantityInStock})
                </option>
              ))}
            </select>
          </div>
          
          <div className="relative">
            <FaWarehouse className="absolute left-3 top-3 text-gray-400" />
            <select 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none bg-white" 
              value={formData.warehouseCode} 
              onChange={(e) => setFormData({ ...formData, warehouseCode: e.target.value })} 
              required
            >
              <option value="">Select Warehouse</option>
              {warehouses.map(w => (
                <option key={w.warehouseCode} value={w.warehouseCode}>
                  {w.warehouseCode} - {w.warehouseName}
                </option>
              ))}
            </select>
          </div>
          
          <div className="relative">
            <FaCalendar className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="date" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" 
              value={formData.transactionDate} 
              onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })} 
              required 
            />
          </div>
          
          <div className="relative">
            <input 
              type="number" 
              placeholder="Quantity *" 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500" 
              value={formData.quantityMoved} 
              onChange={(e) => setFormData({ ...formData, quantityMoved: parseInt(e.target.value) })} 
              required 
            />
          </div>
          
          <div className="relative">
            <select 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 appearance-none bg-white font-semibold" 
              value={formData.transactionType} 
              onChange={(e) => setFormData({ ...formData, transactionType: e.target.value })}
            >
              <option value="IN" className="text-green-600">📥 IN - Stock In</option>
              <option value="OUT" className="text-red-600">📤 OUT - Stock Out</option>
            </select>
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          <button 
            type="submit" 
            className={`px-6 py-2 rounded-lg text-white font-semibold flex items-center gap-2 transition duration-300 ${
              editingId 
                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700' 
                : 'bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700'
            }`}
          >
            {editingId ? <FaSave /> : <FaPlus />}
            {editingId ? 'Update Transaction' : 'Add Transaction'}
          </button>
          {editingId && (
            <button 
              type="button" 
              onClick={resetForm} 
              className="px-6 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition duration-300 flex items-center gap-2"
            >
              <FaTimes />
              Cancel
            </button>
          )}
        </div>
      </form>

      {/* Transaction Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-orange-800 to-red-800">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">ID</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Product</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Warehouse</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">Quantity</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-white uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions.map((t, idx) => (
                <tr key={t.transactionId} className={`hover:bg-gray-50 transition duration-200 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                  <td className="px-6 py-4 font-mono text-sm font-semibold text-gray-900">#{t.transactionId}</td>
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{t.productName}</div>
                    <div className="text-xs text-gray-500 font-mono">{t.productCode}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-gray-900">{t.warehouseName}</div>
                    <div className="text-xs text-gray-500 font-mono">{t.warehouseCode}</div>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{new Date(t.transactionDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">{t.quantityMoved}</td>
                  <td className="px-6 py-4">{getTransactionTypeBadge(t.transactionType)}</td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleEdit(t)} 
                      className="bg-yellow-500 text-white px-3 py-1 rounded-lg mr-2 hover:bg-yellow-600 transition duration-200 inline-flex items-center gap-1"
                    >
                      <FaEdit size={12} /> Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(t.transactionId)} 
                      className="bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 transition duration-200 inline-flex items-center gap-1"
                    >
                      <FaTrash size={12} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {transactions.length === 0 && (
          <div className="text-center py-12">
            <FaExchangeAlt className="mx-auto text-6xl text-gray-300 mb-4" />
            <p className="text-gray-500">No transactions found</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Transaction;
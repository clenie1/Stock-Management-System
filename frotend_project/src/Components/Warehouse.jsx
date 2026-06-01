import React, { useState, useEffect } from "react";
import { FaWarehouse, FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaSearch, FaMapMarkerAlt, FaBuilding } from 'react-icons/fa';

function Warehouse() {
  const [warehouses, setWarehouses] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    warehouseCode: "",
    warehouseName: "",
    warehouseLocation: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    fetchWarehouses();
  }, []);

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
      const url = editingId ? `http://localhost:5000/api/warehouses/${editingId}` : "http://localhost:5000/api/warehouses";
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
        setMessage({ text: editingId ? "Warehouse updated successfully!" : "Warehouse added successfully!", type: "success" });
        resetForm();
        fetchWarehouses();
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } else {
        setMessage({ text: "Operation failed", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Error saving warehouse", type: "error" });
    }
  };

  const handleEdit = (warehouse) => {
    setFormData(warehouse);
    setEditingId(warehouse.warehouseCode);
  };

  const handleDelete = async (warehouseCode) => {
    if (window.confirm("⚠️ Delete this warehouse? This will also delete related transactions.")) {
      try {
        const response = await fetch(`http://localhost:5000/api/warehouses/${warehouseCode}`, {
          method: "DELETE",
          headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        if (response.ok) {
          setMessage({ text: "Warehouse deleted successfully!", type: "success" });
          fetchWarehouses();
          setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        }
      } catch (error) {
        setMessage({ text: "Error deleting warehouse", type: "error" });
      }
    }
  };

  const resetForm = () => {
    setFormData({ warehouseCode: "", warehouseName: "", warehouseLocation: "" });
    setEditingId(null);
  };

  const filteredWarehouses = warehouses.filter(warehouse =>
    warehouse.warehouseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    warehouse.warehouseCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (warehouse.warehouseLocation && warehouse.warehouseLocation.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Warehouse Management</h1>
          <p className="text-gray-500 mt-1">Manage your storage facilities</p>
        </div>
        <div className="bg-purple-100 rounded-full px-4 py-2">
          <FaWarehouse className="inline mr-2 text-purple-600" />
          <span className="font-semibold text-purple-600">{warehouses.length} Total Warehouses</span>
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
          <div className={`w-1 h-8 rounded-full ${editingId ? 'bg-yellow-500' : 'bg-purple-500'}`}></div>
          <h2 className="text-xl font-bold text-gray-800">
            {editingId ? '✏️ Edit Warehouse' : '➕ Add New Warehouse'}
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <FaBuilding className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Warehouse Code *" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500" 
              value={formData.warehouseCode} 
              onChange={(e) => setFormData({ ...formData, warehouseCode: e.target.value })} 
              required 
              disabled={editingId} 
            />
          </div>
          
          <div className="relative">
            <FaWarehouse className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Warehouse Name *" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500" 
              value={formData.warehouseName} 
              onChange={(e) => setFormData({ ...formData, warehouseName: e.target.value })} 
              required 
            />
          </div>
          
          <div className="relative">
            <FaMapMarkerAlt className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Warehouse Location" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500" 
              value={formData.warehouseLocation} 
              onChange={(e) => setFormData({ ...formData, warehouseLocation: e.target.value })} 
            />
          </div>
        </div>
        
        <div className="flex gap-2 mt-4">
          <button 
            type="submit" 
            className={`px-6 py-2 rounded-lg text-white font-semibold flex items-center gap-2 transition duration-300 ${
              editingId 
                ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700' 
                : 'bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700'
            }`}
          >
            {editingId ? <FaSave /> : <FaPlus />}
            {editingId ? 'Update Warehouse' : 'Add Warehouse'}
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

      {/* Search Bar */}
      <div className="relative">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search warehouses by name, code, or location..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Warehouse Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-purple-800 to-pink-800">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Code</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Location</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-white uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredWarehouses.map((w, idx) => (
                <tr key={w.warehouseCode} className={`hover:bg-gray-50 transition duration-200 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                  <td className="px-6 py-4 font-mono text-sm font-semibold text-gray-900">{w.warehouseCode}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{w.warehouseName}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {w.warehouseLocation ? (
                      <span className="inline-flex items-center gap-1">
                        <FaMapMarkerAlt className="text-gray-400" size={12} />
                        {w.warehouseLocation}
                      </span>
                    ) : '-'}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleEdit(w)} 
                      className="bg-yellow-500 text-white px-3 py-1 rounded-lg mr-2 hover:bg-yellow-600 transition duration-200 inline-flex items-center gap-1"
                    >
                      <FaEdit size={12} /> Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(w.warehouseCode)} 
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
        {filteredWarehouses.length === 0 && (
          <div className="text-center py-12">
            <FaWarehouse className="mx-auto text-6xl text-gray-300 mb-4" />
            <p className="text-gray-500">No warehouses found</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Warehouse;
import React, { useState, useEffect } from "react";
import { FaBox, FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaSearch, FaDollarSign, FaTag, FaBuilding, FaCalendar } from 'react-icons/fa';

function Product() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    productCode: "",
    productName: "",
    category: "",
    quantityInStock: 0,
    unitPrice: 0,
    supplierName: "",
    dateReceived: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState({ text: "", type: "" });

  const getToken = () => localStorage.getItem('token');

  useEffect(() => {
    fetchProducts();
  }, []);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editingId ? `http://localhost:5000/api/products/${editingId}` : "http://localhost:5000/api/products";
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
        setMessage({ text: editingId ? "Product updated successfully!" : "Product added successfully!", type: "success" });
        resetForm();
        fetchProducts();
        setTimeout(() => setMessage({ text: "", type: "" }), 3000);
      } else {
        setMessage({ text: "Operation failed", type: "error" });
      }
    } catch (error) {
      setMessage({ text: "Error saving product", type: "error" });
    }
  };

  const handleEdit = (product) => {
    setFormData(product);
    setEditingId(product.productCode);
  };

  const handleDelete = async (productCode) => {
    if (window.confirm("⚠️ Delete this product? This will also delete related transactions.")) {
      try {
        const response = await fetch(`http://localhost:5000/api/products/${productCode}`, {
          method: "DELETE",
          headers: { 'Authorization': `Bearer ${getToken()}` }
        });
        if (response.ok) {
          setMessage({ text: "Product deleted successfully!", type: "success" });
          fetchProducts();
          setTimeout(() => setMessage({ text: "", type: "" }), 3000);
        }
      } catch (error) {
        setMessage({ text: "Error deleting product", type: "error" });
      }
    }
  };

  const resetForm = () => {
    setFormData({ productCode: "", productName: "", category: "", quantityInStock: 0, unitPrice: 0, supplierName: "", dateReceived: "" });
    setEditingId(null);
  };

  const filteredProducts = products.filter(product =>
    product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (product.category && product.category.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Product Management</h1>
          <p className="text-gray-500 mt-1">Manage your product inventory</p>
        </div>
        <div className="bg-blue-100 rounded-full px-4 py-2">
          <FaBox className="inline mr-2 text-blue-600" />
          <span className="font-semibold text-blue-600">{products.length} Total Products</span>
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
          <div className={`w-1 h-8 rounded-full ${editingId ? 'bg-yellow-500' : 'bg-blue-500'}`}></div>
          <h2 className="text-xl font-bold text-gray-800">
            {editingId ? '✏️ Edit Product' : '➕ Add New Product'}
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <FaBox className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Product Code *" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.productCode} 
              onChange={(e) => setFormData({ ...formData, productCode: e.target.value })} 
              required 
              disabled={editingId} 
            />
          </div>
          
          <div className="relative">
            <FaTag className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Product Name *" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.productName} 
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })} 
              required 
            />
          </div>
          
          <div className="relative">
            <FaTag className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Category" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.category} 
              onChange={(e) => setFormData({ ...formData, category: e.target.value })} 
            />
          </div>
          
          <div className="relative">
            <input 
              type="number" 
              placeholder="Quantity in Stock" 
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.quantityInStock} 
              onChange={(e) => setFormData({ ...formData, quantityInStock: parseInt(e.target.value) })} 
              required 
            />
          </div>
          
          <div className="relative">
            <FaDollarSign className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="number" 
              step="0.01" 
              placeholder="Unit Price" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.unitPrice} 
              onChange={(e) => setFormData({ ...formData, unitPrice: parseFloat(e.target.value) })} 
              required 
            />
          </div>
          
          <div className="relative">
            <FaBuilding className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="text" 
              placeholder="Supplier Name" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.supplierName} 
              onChange={(e) => setFormData({ ...formData, supplierName: e.target.value })} 
            />
          </div>
          
          <div className="relative">
            <FaCalendar className="absolute left-3 top-3 text-gray-400" />
            <input 
              type="date" 
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
              value={formData.dateReceived} 
              onChange={(e) => setFormData({ ...formData, dateReceived: e.target.value })} 
            />
          </div>
          
          <div className="flex gap-2">
            <button 
              type="submit" 
              className={`flex-1 px-4 py-2 rounded-lg text-white font-semibold flex items-center justify-center gap-2 transition duration-300 ${
                editingId 
                  ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700' 
                  : 'bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
              }`}
            >
              {editingId ? <FaSave /> : <FaPlus />}
              {editingId ? 'Update' : 'Add'}
            </button>
            {editingId && (
              <button 
                type="button" 
                onClick={resetForm} 
                className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg hover:from-gray-600 hover:to-gray-700 transition duration-300 flex items-center gap-2"
              >
                <FaTimes />
                Cancel
              </button>
            )}
          </div>
        </div>
      </form>

      {/* Search Bar */}
      <div className="relative">
        <FaSearch className="absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search products by name, code, or category..."
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Product Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-800 to-gray-900">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Code</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Name</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Category</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">Stock</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-white uppercase tracking-wider">Price</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Supplier</th>
                <th className="px-6 py-4 text-center text-xs font-bold text-white uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProducts.map((p, idx) => (
                <tr key={p.productCode} className={`hover:bg-gray-50 transition duration-200 ${idx % 2 === 0 ? 'bg-white' : 'bg-gray-50'}`}>
                  <td className="px-6 py-4 font-mono text-sm font-semibold text-gray-900">{p.productCode}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">{p.productName}</td>
                  <td className="px-6 py-4">
                    {p.category && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-semibold">
                        {p.category}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span className={`font-semibold ${p.quantityInStock < 10 ? 'text-red-600' : 'text-gray-900'}`}>
                      {p.quantityInStock}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right font-semibold text-green-600">${p.unitPrice}</td>
                  <td className="px-6 py-4 text-gray-600">{p.supplierName || '-'}</td>
                  <td className="px-6 py-4 text-center">
                    <button 
                      onClick={() => handleEdit(p)} 
                      className="bg-yellow-500 text-white px-3 py-1 rounded-lg mr-2 hover:bg-yellow-600 transition duration-200 inline-flex items-center gap-1"
                    >
                      <FaEdit size={12} /> Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(p.productCode)} 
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
        {filteredProducts.length === 0 && (
          <div className="text-center py-12">
            <FaBox className="mx-auto text-6xl text-gray-300 mb-4" />
            <p className="text-gray-500">No products found</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Product;
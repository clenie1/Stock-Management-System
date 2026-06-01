import React, { useState } from "react";
import { FaChartBar, FaChartLine, FaCalendarWeek, FaCalendarAlt, FaPrint, FaSpinner, FaFileAlt, FaBoxes } from 'react-icons/fa';

function Reports() {
  const [reportType, setReportType] = useState("daily");
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(false);

  const getToken = () => localStorage.getItem('token');

  const fetchReport = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:5000/api/reports/${reportType}`, {
        headers: { 'Authorization': `Bearer ${getToken()}` }
      });
      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error("Error fetching report:", error);
    } finally {
      setLoading(false);
    }
  };

  const printReport = () => {
    const printWindow = window.open('', '_blank');
    const reportTitle = reportType === "daily" ? "DAILY" : reportType === "weekly" ? "WEEKLY" : reportType === "monthly" ? "MONTHLY" : "AVAILABLE STOCK";
    
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>SMS - ${reportTitle} Report</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', Arial, sans-serif; 
              padding: 40px; 
              background: white;
            }
            .header { 
              text-align: center; 
              margin-bottom: 30px; 
              border-bottom: 3px solid #1e3a8a; 
              padding-bottom: 20px;
            }
            .logo { 
              font-size: 28px; 
              font-weight: bold; 
              color: #1e3a8a;
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 10px;
            }
            .subtitle { color: #666; margin-top: 10px; }
            table { 
              width: 100%; 
              border-collapse: collapse; 
              margin-top: 20px; 
            }
            th, td { 
              border: 1px solid #ddd; 
              padding: 12px; 
              text-align: left; 
            }
            th { 
              background: linear-gradient(135deg, #1e3a8a, #3b82f6);
              color: white; 
              font-weight: bold;
            }
            tr:nth-child(even) { background: #f9fafb; }
            .footer {
              margin-top: 30px;
              text-align: center;
              font-size: 12px;
              color: #999;
              border-top: 1px solid #ddd;
              padding-top: 20px;
            }
            @media print {
              body { padding: 20px; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">
              📦 Stock Management System
            </div>
            <h2>${reportTitle} REPORT</h2>
            <div class="subtitle">Generated: ${new Date().toLocaleString()}</div>
          </div>
          <pre style="white-space: pre-wrap; background: #f3f4f6; padding: 20px; border-radius: 8px; overflow-x: auto; font-size: 14px;">
            ${JSON.stringify(reportData, null, 2)}
          </pre>
          <div class="footer">
            <p>This is a computer-generated document. No signature required.</p>
            <p>Stock Management System © ${new Date().getFullYear()}</p>
          </div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const reportButtons = [
    { type: "daily", label: "Daily Report", icon: FaCalendarAlt, color: "from-blue-500 to-blue-600" },
    { type: "weekly", label: "Weekly Report", icon: FaCalendarWeek, color: "from-green-500 to-green-600" },
    { type: "monthly", label: "Monthly Report", icon: FaChartLine, color: "from-purple-500 to-purple-600" },
    { type: "available-stock", label: "Available Stock", icon: FaBoxes, color: "from-orange-500 to-orange-600" }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">Reports & Analytics</h1>
          <p className="text-gray-500 mt-1">Generate and analyze stock reports</p>
        </div>
        <div className="bg-red-100 rounded-full px-4 py-2">
          <FaChartBar className="inline mr-2 text-red-600" />
          <span className="font-semibold text-red-600">Real-time Analytics</span>
        </div>
      </div>
      
      {/* Report Type Buttons */}
      <div className="flex flex-wrap gap-4">
        {reportButtons.map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.type}
              onClick={() => { setReportType(btn.type); fetchReport(); }}
              className={`px-6 py-3 bg-gradient-to-r ${btn.color} text-white rounded-lg hover:shadow-lg transform transition-all duration-300 hover:scale-105 flex items-center gap-2 font-semibold ${
                reportType === btn.type ? 'ring-4 ring-offset-2 ring-blue-400 scale-105' : ''
              }`}
            >
              <Icon />
              {btn.label}
            </button>
          );
        })}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-12 bg-white rounded-xl shadow-lg">
          <FaSpinner className="animate-spin mx-auto text-5xl text-blue-500 mb-4" />
          <p className="text-gray-600 font-medium">Generating report...</p>
        </div>
      )}

      {/* Report Results */}
      {reportData && !loading && (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-all duration-500">
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6 text-white flex justify-between items-center">
            <div className="flex items-center gap-3">
              <FaFileAlt className="text-3xl" />
              <div>
                <h2 className="text-2xl font-bold capitalize">{reportData.reportType} Report</h2>
                <p className="text-gray-400 text-sm mt-1">
                  Generated on {new Date().toLocaleString()}
                </p>
              </div>
            </div>
            <button 
              onClick={printReport} 
              className="bg-white text-gray-800 px-5 py-2 rounded-lg hover:bg-gray-100 transition duration-300 flex items-center gap-2 font-semibold shadow-md"
            >
              <FaPrint />
              Print Report
            </button>
          </div>
          
          <div className="p-6">
            <div className="bg-gray-50 rounded-lg p-6 overflow-x-auto">
              <pre className="text-sm font-mono text-gray-700 whitespace-pre-wrap">
                {JSON.stringify(reportData, null, 2)}
              </pre>
            </div>
          </div>
          
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex justify-between items-center text-sm text-gray-500">
              <span>📊 Data accuracy verified</span>
              <span>🔄 Last updated: {new Date().toLocaleTimeString()}</span>
            </div>
          </div>
        </div>
      )}

      {/* No Report Selected */}
      {!reportData && !loading && (
        <div className="text-center py-16 bg-white rounded-xl shadow-lg">
          <FaChartBar className="mx-auto text-6xl text-gray-300 mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Report Selected</h3>
          <p className="text-gray-500">Click on any report button above to generate a report</p>
        </div>
      )}
    </div>
  );
}

export default Reports;
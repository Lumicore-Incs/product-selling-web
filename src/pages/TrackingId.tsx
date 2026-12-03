

import React, { useState } from 'react';
import { AlertSnackbar } from '../components/AlertSnackbar';
import { parseTrackingExcel, TrackingExcelVersion, TrackingRow } from '../utils/excelUtils';
import { uploadTracking } from '../services/orders/orderService';

// Responsive breakpoint for mobile (Tailwind: md = 768px)
function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false);
  React.useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  return isMobile;
}



export const TrackingId: React.FC = () => {
  const [rows, setRows] = useState<TrackingRow[]>([]);
  const [excelVersion, setExcelVersion] = useState<TrackingExcelVersion>('01');
  const [isLoading, setIsLoading] = useState(false);
  const [alert, setAlert] = useState<{ open: boolean; message: string; type: 'success' | 'error' }>({ open: false, message: '', type: 'error' });
  const isMobile = useIsMobile();
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      '.xlsx',
      '.xls',
    ];
    if (!allowedTypes.some(type => file.type === type || file.name.endsWith(type))) {
      setAlert({ open: true, message: 'Please upload a valid Excel file (.xlsx or .xls)', type: 'error' });
      return;
    }
    setIsLoading(true);
    try {
      const data = await parseTrackingExcel(file, excelVersion);
      setRows(data);
      setAlert({ open: true, message: 'Excel uploaded successfully!', type: 'success' });
    } catch (err) {
      setAlert({ open: true, message: 'Failed to parse Excel file', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setRows([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleVersionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setExcelVersion(e.target.value as TrackingExcelVersion);
    handleClear();
  };

  const handleSubmit = async () => {
    if (rows.length === 0) {
      setAlert({ open: true, message: 'No data to submit', type: 'error' });
      return;
    }

    setIsLoading(true);
    try {
      const trackingData = rows.map(row => ({
        wayBillNo: row.waybillId,
        orderId: row.orderId,
        customerName: row.customerName,
        contact: row.phoneNumber
      }));

      await uploadTracking(trackingData);
      setAlert({ open: true, message: 'Data uploaded successfully!', type: 'success' });
      handleClear();
    } catch (error) {
      setAlert({ open: true, message: 'Failed to upload tracking data', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full mx-auto p-3 sm:p-6 rounded-lg relative">
      <AlertSnackbar
        message={alert.message}
        type={alert.type}
        open={alert.open}
        onClose={() => setAlert(a => ({ ...a, open: false }))}
      />
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4 sm:mb-6">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Tracking ID</h1>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            aria-label="Excel version"
            className="flex-1 sm:flex-none px-3 py-2 border border-gray-300 rounded-xl bg-white text-sm sm:text-base"
            value={excelVersion}
            onChange={handleVersionChange}
            disabled={isLoading}
          >
            <option value="01">Version 01</option>
            <option value="02">Version 02</option>
          </select>
          <label className="inline-block flex-1 sm:flex-none">
            <input
              type="file"
              accept=".xlsx,.xls"
              className="hidden"
              onChange={handleExcelUpload}
              ref={fileInputRef}
              disabled={isLoading}
            />
            <span className={`block w-full sm:w-auto text-center px-3 sm:px-4 py-2 ${!rows.length ? 'bg-[#0B818D] hover:bg-[#045f69]' : 'bg-gray-400'} text-white rounded-md cursor-pointer transition text-sm sm:text-base ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}>
              Upload
            </span>
          </label>
          {rows.length > 0 && (
            <>
              <button
                type="button"
                className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-[#0B818D] text-white rounded-md hover:bg-[#045f69]  transition text-sm sm:text-base ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? 'Submitting...' : 'Submit'}
              </button>
              <button
                type="button"
                className={`flex-1 sm:flex-none px-3 sm:px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition text-sm sm:text-base ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
                onClick={handleClear}
                disabled={isLoading}
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>
      {/* Responsive Table/Card View */}
      {!isMobile ? (
        <div className="overflow-x-auto rounded-xl shadow border border-gray-200 rounded-lg bg-[#FFFFFF7D]" style={{ backdropFilter: 'border-radius(18px)' }}>
          <table className="min-w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-5 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Order Date</th>
                <th className="px-4 py-5 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Waybill Id</th>
                <th className="px-4 py-5 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Order Id</th>
                <th className="px-4 py-5 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Customer Name</th>
                <th className="px-4 py-5 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Phone Number</th>
                <th className="px-4 py-5 text-left text-sm font-medium text-gray-700 whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.length === 0 && !isLoading && (
                <tr>
                  <td colSpan={7} className="text-center py-8 text-gray-400">No data. Please upload an Excel file.</td>
                </tr>
              )}
              {rows.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 whitespace-nowrap text-sm">{row.orderDate}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">{row.waybillId}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">{row.orderId}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">{row.customerName}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">{row.phoneNumber}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm">{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {isLoading && <div className="py-8 text-center text-blue-600">Loading...</div>}
        </div>
      ) : (
        // Mobile: Card view
        <div className="flex flex-col gap-4">
          {rows.length === 0 && !isLoading && (
            <div className="text-center py-8 text-gray-400 bg-white rounded shadow">No data. Please upload an Excel file.</div>
          )}
          {rows.map((row, idx) => (
            <div key={idx} className="bg-white rounded shadow p-4 border border-gray-200">
              <div className="flex justify-between py-1 border-b last:border-b-0">
                <span className="font-semibold text-gray-700">Order Date</span>
                <span className="text-gray-900 ml-4">{row.orderDate}</span>
              </div>
              <div className="flex justify-between py-1 border-b last:border-b-0">
                <span className="font-semibold text-gray-700">Waybill Id</span>
                <span className="text-gray-900 ml-4">{row.waybillId}</span>
              </div>
              <div className="flex justify-between py-1 border-b last:border-b-0">
                <span className="font-semibold text-gray-700">Order ID</span>
                <span className="text-gray-900 ml-4">{row.orderId}</span>
              </div>
              <div className="flex justify-between py-1 border-b last:border-b-0">
                <span className="font-semibold text-gray-700">Customer Name</span>
                <span className="text-gray-900 ml-4">{row.customerName}</span>
              </div>
              <div className="flex justify-between py-1 border-b last:border-b-0">
                <span className="font-semibold text-gray-700">Phone Number</span>
                <span className="text-gray-900 ml-4">{row.phoneNumber}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="font-semibold text-gray-700">Status</span>
                <span className="text-gray-900 ml-4">{row.status}</span>
              </div>
            </div>
          ))}
          {isLoading && <div className="py-8 text-center text-blue-600">Loading...</div>}
        </div>
      )}
    </div>
  );
};

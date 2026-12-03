import * as XLSX from 'xlsx';

export interface TrackingRow {
  orderDate: string;
  waybillId: string;
  orderId: string;
  customerName: string;
  deliveryAddress: string;
  phoneNumber: string;
  status: string;
}

export type TrackingExcelVersion = '01' | '02';

export function parseTrackingExcel(file: File, version: TrackingExcelVersion = '01'): Promise<TrackingRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const json: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
      const headers = version === '02'
        ? {
            orderDate: 'ORDER DATE',
            waybillId: 'WAYBILL ID',
            orderId: 'ORDER ID',
            customerName: 'CUSTOMER NAME',
            deliveryAddress: 'DELIVERY ADDRESS',
            phoneNumber: 'PHONE NUMBER',
            status: 'STATUS',
          }
        : {
            orderDate: 'Order Date',
            waybillId: 'Waybill Id',
            orderId: 'Order ID',
            customerName: 'Customer Name',
            deliveryAddress: 'Delivery Address',
            phoneNumber: 'Phone Number',
            status: 'Status',
          };
      const mapped: TrackingRow[] = json.map(row => ({
        orderDate: row[headers.orderDate] || '',
        waybillId: row[headers.waybillId] || '',
        orderId: row[headers.orderId] || '',
        customerName: row[headers.customerName] || '',
        deliveryAddress: row[headers.deliveryAddress] || '',
        phoneNumber: row[headers.phoneNumber] || '',
        status: row[headers.status] || '',
      }));
      resolve(mapped);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

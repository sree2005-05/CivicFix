import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png' });
export const ReportsMap = ({ reports }) => {
  const center = reports.length ? [reports[0].latitude, reports[0].longitude] : [20.5937, 78.9629];
  return <div className="h-96 rounded-2xl overflow-hidden border border-slate-800"><MapContainer center={center} zoom={reports.length ? 13 : 5} className="h-full w-full" scrollWheelZoom><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{reports.map((report) => <Marker key={report.id} position={[report.latitude, report.longitude]}><Popup><div className="w-44">{report.image_url && <img src={report.image_url} alt="" className="w-full h-20 object-cover rounded mb-2"/>}<p className="font-semibold">{report.title}</p><p className="text-xs">{report.priority} priority</p><Link className="text-xs text-emerald-700" to={`/admin/reports/${report.id}`}>Open report</Link></div></Popup></Marker>)}</MapContainer></div>;
};

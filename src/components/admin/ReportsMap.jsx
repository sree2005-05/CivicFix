import React, { useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Link } from 'react-router-dom';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({ iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png', iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png', shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png' });

// A small, dependency-free spatial cluster groups nearby pins before rendering.
const clusterReports = (reports) => Object.values(reports.reduce((clusters, report) => {
  const key = `${Math.round(Number(report.latitude) * 80)}:${Math.round(Number(report.longitude) * 80)}`;
  (clusters[key] ||= []).push(report);
  return clusters;
}, {}));

export const ReportsMap = ({ reports = [], onPinClick }) => {
  const validReports = reports.filter(({ latitude, longitude }) => Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude)));
  const clusters = useMemo(() => clusterReports(validReports), [validReports]);
  const center = validReports.length ? [Number(validReports[0].latitude), Number(validReports[0].longitude)] : [20.5937, 78.9629];
  return <div className="h-96 rounded-2xl overflow-hidden border border-slate-800"><MapContainer center={center} zoom={validReports.length ? 13 : 5} className="h-full w-full" scrollWheelZoom><TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>{clusters.map((cluster) => {
    const [first] = cluster; const position = [Number(first.latitude), Number(first.longitude)];
    if (cluster.length > 1) return <CircleMarker key={cluster.map(({ id }) => id).join('-')} center={position} radius={17} pathOptions={{ color: '#0f766e', fillColor: '#2dd4bf', fillOpacity: 0.9 }}><Popup><p className="font-semibold">{cluster.length} nearby reports</p><div className="mt-2 flex flex-col gap-1">{cluster.slice(0, 5).map((report) => <Link key={report.id} className="text-xs text-emerald-700" to={`/admin/reports/${report.id}`}>{report.title}</Link>)}</div></Popup></CircleMarker>;
    const report = first;
    return <Marker key={report.id} position={position} eventHandlers={{ click: () => onPinClick?.(report.id) }}><Popup><div className="w-44">{report.image_url && <img src={report.image_url} alt="" className="w-full h-20 object-cover rounded mb-2"/>}<p className="font-semibold">{report.title}</p><p className="text-xs">{report.priority} priority</p><Link className="text-xs text-emerald-700" to={`/admin/reports/${report.id}`}>Open report</Link></div></Popup></Marker>;
  })}</MapContainer></div>;
};

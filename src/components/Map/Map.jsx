import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, CircleMarker, useMap, Polyline } from 'react-leaflet';
import { useSearchParams } from 'react-router-dom';
import MarkerClusterGroup from 'react-leaflet-cluster';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';
import 'leaflet.markercluster/dist/MarkerCluster.css';
import 'leaflet.markercluster/dist/MarkerCluster.Default.css';

import Sidebar from '../Sidebar/Sidebar';
import ModalForm from '../UI/ModalForm';
import MapController from './MapController';
import { getIcon } from '../../utils/iconHelpers';
import { MapPin, Navigation, X } from 'lucide-react';

const API = 'http://localhost:5000/api';

const ClickHandler = ({ onMapClick, isLoggedIn }) => {
  useMapEvents({ click: (e) => isLoggedIn && onMapClick(e.latlng) });
  return null;
};

const FlyToUser = ({ pos }) => {
  const map = useMap();
  useEffect(() => { if (pos) map.flyTo(pos, 16, { animate: true }); }, [pos, map]);
  return null;
};

const BaliMap = ({ isLoggedIn, setIsLoggedIn, markers, fetchData }) => {
  const [groups, setGroups] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState('');
  const [targetMarker, setTargetMarker] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [tempCoords, setTempCoords] = useState(null);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ name: '', category_id: '', address: '', metadata: {} });
  const [userLocation, setUserLocation] = useState(null);
  const [routeCoords, setRouteCoords] = useState([]);
  const [routeInfo, setRouteInfo] = useState(null);
  const [isRouting, setIsRouting] = useState(false);
  const [clickedMarkerId, setClickedMarkerId] = useState(null);

  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/groups`),
      axios.get(`${API}/categories`)
    ]).then(([resGroups, resCats]) => {
      setGroups(resGroups.data);
      setCategories(resCats.data);
    });
  }, []);

  const nav_lat = searchParams.get('nav_lat');
  const nav_lng = searchParams.get('nav_lng');
  useEffect(() => {
    if (nav_lat && nav_lng) fetchRoute(parseFloat(nav_lat), parseFloat(nav_lng));
  }, [nav_lat, nav_lng]);

  const fetchRoute = (destLat, destLng) => {
    setIsRouting(true);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        try {
          const url = `https://router.project-osrm.org/route/v1/driving/${coords.longitude},${coords.latitude};${destLng},${destLat}?overview=full&geometries=geojson`;
          const data = await (await fetch(url)).json();
          if (data.routes?.[0]) {
            const route = data.routes[0];
            const path = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
            setRouteCoords(path);
            setUserLocation([coords.latitude, coords.longitude]);
            const km = (route.distance / 1000).toFixed(1);
            const menit = Math.ceil(route.duration / 60);
            setRouteInfo({
              distance: km < 1 ? `${Math.round(route.distance)} m` : `${km} km`,
              duration: `${menit} menit`
            });
          }
        } catch {
          alert('Gagal mengambil rute. Periksa koneksi internet.');
        }
        setIsRouting(false);
      },
      () => {
        alert('Aktifkan izin lokasi untuk fitur navigasi.');
        setIsRouting(false);
      }
    );
  };

  const handleEdit = (m) => {
    setEditId(m.id);
    setTempCoords({ lat: m.latitude, lng: m.longitude });
    setFormData({
      name: m.name,
      category_id: m.category_id,
      address: m.address,
      metadata: typeof m.metadata === 'string' ? JSON.parse(m.metadata) : (m.metadata || {})
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const url = `${API}/points${editId ? `/${editId}` : ''}`;
    try {
      await axios[editId ? 'put' : 'post'](url, {
        ...formData,
        latitude: tempCoords.lat,
        longitude: tempCoords.lng,
        metadata: JSON.stringify(formData.metadata)
      });
      closeForm();
      fetchData();
    } catch (err) { console.error(err); }
  };

  const updatePosition = async (id, { lat, lng }) => {
    const marker = markers.find(m => m.id === id);
    if (!marker) return;
    try {
      await axios.put(`${API}/points/${id}`, { ...marker, latitude: lat, longitude: lng });
      fetchData();
    } catch (err) { console.error(err); }
  };

  const deleteMarker = async (id) => {
    if (window.confirm('Hapus lokasi ini?')) {
      await axios.delete(`${API}/points/${id}`);
      fetchData();
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setTempCoords(null);
    setFormData({ name: '', category_id: '1', address: '', metadata: {} });
  };

  const locateUser = () => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setUserLocation([coords.latitude, coords.longitude]),
      () => alert('Tidak dapat mengakses lokasi.')
    );
  };

  const filteredMarkers = selectedGroup
    ? markers.filter(m => String(m.group_id) === String(selectedGroup))
    : markers;

  return (
    <div className="flex h-screen w-screen overflow-hidden font-sans">
      <Sidebar
        markers={filteredMarkers} groups={groups} selectedGroup={selectedGroup}
        onGroupChange={setSelectedGroup} onPointClick={setTargetMarker}
        isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} onEdit={handleEdit} onDelete={deleteMarker}
      />

      <div className="flex-1 relative">
        <MapContainer center={[-8.4095, 115.1889]} zoom={11} className="h-full w-full">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapController targetMarker={targetMarker} markers={markers} clickedMarkerId={clickedMarkerId} />
          <FlyToUser pos={userLocation} />
          <ClickHandler isLoggedIn={isLoggedIn} onMapClick={(c) => { setTempCoords(c); setEditId(null); setShowForm(true); }} />

          {userLocation && (
            <>
              <CircleMarker center={userLocation} radius={14} pathOptions={{ color: '#3b82f6', fillColor: '#3b82f6', fillOpacity: 0.15, weight: 2 }} />
              <CircleMarker center={userLocation} radius={6} pathOptions={{ color: 'white', fillColor: '#3b82f6', fillOpacity: 1, weight: 2 }}>
                <Popup><b className="text-blue-600 text-xs">📍 Lokasi Anda</b></Popup>
              </CircleMarker>
            </>
          )}

          {routeCoords.length > 0 && (
            <Polyline positions={routeCoords} color="#2563eb" weight={5} opacity={0.8} />
          )}

          <MarkerClusterGroup chunkedLoading>
            {filteredMarkers.map((m) => {
              const meta = typeof m.metadata === 'string' ? JSON.parse(m.metadata) : (m.metadata || {});
              return (
                <Marker
                  key={m.id} position={[Number(m.latitude), Number(m.longitude)]}
                  icon={getIcon(m.category_id, m.color)}
                  draggable={isLoggedIn}
                  eventHandlers={{
                    dragend: (e) => updatePosition(m.id, e.target.getLatLng()),
                    contextmenu: () => isLoggedIn && deleteMarker(m.id),
                    popupopen: () => {
                      setClickedMarkerId(m.id);
                      if (searchParams.get('open')) {
                        const p = new URLSearchParams(searchParams);
                        p.delete('open');
                        setSearchParams(p);
                      }
                    },
                    popupclose: () => setClickedMarkerId(null),
                  }}
                >
                  <Popup>
                    <div className="p-3 min-w-[200px] font-sans">
                      <h4 className="font-bold text-slate-800 text-base border-b pb-2">{m.name}</h4>
                      <span className="text-xs font-bold text-white px-2 py-0.5 rounded mt-2 inline-block" style={{ backgroundColor: m.color }}>
                        {m.category_name}
                      </span>
                      <p className="text-xs text-slate-500 font-mono mt-2">
                        {Number(m.latitude).toFixed(6)}, {Number(m.longitude).toFixed(6)}
                      </p>
                      {Object.keys(meta).length > 0 && (
                        <div className="mt-2 space-y-1">
                          {Object.entries(meta).map(([key, value]) => (
                            <div key={key} className="flex justify-between text-xs border-b pb-1">
                              <span className="text-slate-400 capitalize">{key.replace(/_/g, ' ')}</span>
                              <span className="font-bold">{value}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-slate-400 mt-2">📍 {m.address}</p>
                      <button
                        onClick={() => fetchRoute(m.latitude, m.longitude)}
                        disabled={isRouting}
                        className="mt-3 w-full flex items-center justify-center gap-1 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Navigation size={12} /> {isRouting ? 'Menghitung...' : 'Navigasi ke Sini'}
                      </button>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MarkerClusterGroup>

          {tempCoords && !editId && <Marker position={[tempCoords.lat, tempCoords.lng]} />}
        </MapContainer>

        <button
          onClick={locateUser}
          className="absolute bottom-8 right-4 z-[1000] bg-white shadow border px-4 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-blue-50 flex items-center gap-2"
        >
          <MapPin size={14} /> Lokasi Saya
        </button>

        {routeCoords.length > 0 && (
          <div className="absolute bottom-8 left-4 z-[1000] flex items-center gap-2">
            {routeInfo && (
              <div className="bg-white shadow border px-4 py-2 rounded-xl flex items-center gap-3 text-center">
                <div>
                  <p className="text-[9px] text-slate-400 uppercase">Jarak</p>
                  <p className="text-sm font-bold">{routeInfo.distance}</p>
                </div>
                <div className="w-px h-6 bg-slate-200" />
                <div>
                  <p className="text-[9px] text-slate-400 uppercase">Waktu</p>
                  <p className="text-sm font-bold">{routeInfo.duration}</p>
                </div>
              </div>
            )}
            <button
              onClick={() => { setRouteCoords([]); setRouteInfo(null); }}
              className="bg-red-500 text-white shadow px-3 py-2 rounded-xl text-xs font-bold hover:bg-red-600 flex items-center gap-1"
            >
              <X size={14} /> Hapus
            </button>
          </div>
        )}

        <ModalForm show={showForm} onClose={closeForm} formData={formData} setFormData={setFormData} onSave={handleSave} isEdit={!!editId} categories={categories} />
      </div>
    </div>
  );
};

export default BaliMap;

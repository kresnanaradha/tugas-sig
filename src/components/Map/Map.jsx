import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import axios from 'axios';
import 'leaflet/dist/leaflet.css';

import Sidebar from '../Sidebar/Sidebar';
import ModalForm from '../UI/ModalForm';
import MapController from './MapController';
import { getIcon } from '../../utils/iconHelpers';

const ClickHandler = ({ onMapClick, isLoggedIn }) => {
  useMapEvents({ click: (e) => isLoggedIn && onMapClick(e.latlng) });
  return null;
};

const BaliMap = ({ isLoggedIn, setIsLoggedIn, markers, fetchData }) => {
  const [groups, setGroups] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState("");
  const [targetMarker, setTargetMarker] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [tempCoords, setTempCoords] = useState(null);
  const [editId, setEditId] = useState(null);
  const [formData, setFormData] = useState({ name: '', category_id: '', address: '', metadata: {} });

  useEffect(() => {
    Promise.all([
      axios.get('http://localhost:5000/api/groups'),
      axios.get('http://localhost:5000/api/categories')
    ]).then(([resGroups, resCats]) => {
      setGroups(resGroups.data);
      setCategories(resCats.data);
    }).catch(err => console.error("Error fetching master data:", err));
  }, []);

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
    const url = `http://localhost:5000/api/points${editId ? `/${editId}` : ''}`;
    try {
      await axios[editId ? 'put' : 'post'](url, { 
        ...formData, 
        latitude: tempCoords.lat, 
        longitude: tempCoords.lng,
        metadata: JSON.stringify(formData.metadata)
      });
      closeForm();
      fetchData();
    } catch (err) { console.error("Save error:", err); }
  };

  const updatePosition = async (id, { lat, lng }) => {
    const marker = markers.find(m => m.id === id);
    if (!marker) return;
    try {
      await axios.put(`http://localhost:5000/api/points/${id}`, { ...marker, latitude: lat, longitude: lng });
      fetchData();
    } catch (err) { console.error("Update pos error:", err); }
  };

  const deleteMarker = async (id) => {
    if (window.confirm("Hapus lokasi ini?")) {
      await axios.delete(`http://localhost:5000/api/points/${id}`);
      fetchData();
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setTempCoords(null);
    setFormData({ name: '', category_id: '1', address: '', metadata: {} });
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
          <MapController targetMarker={targetMarker} />
          <ClickHandler isLoggedIn={isLoggedIn} onMapClick={(c) => { setTempCoords(c); setEditId(null); setShowForm(true); }} />

          {filteredMarkers.map((m) => (
            <Marker 
              key={m.id} position={[Number(m.latitude), Number(m.longitude)]}
              icon={getIcon(m.category_id, m.color)}
              draggable={isLoggedIn} 
              eventHandlers={{ 
                dragend: (e) => updatePosition(m.id, e.target.getLatLng()),
                // FITUR KLIK KANAN UNTUK HAPUS
                contextmenu: () => isLoggedIn && deleteMarker(m.id) 
              }}
            >
              <Popup className="custom-popup">
                <div className="p-4 min-w-[220px] font-sans">
                  <h4 className="font-black text-slate-800 uppercase italic text-lg border-b pb-3">{m.name}</h4>
                  <div className="mt-3">
                    <span className="text-[10px] font-black text-white px-3 py-1 rounded-lg uppercase italic shadow-sm" style={{ backgroundColor: m.color }}>{m.category_name}</span>
                  </div>
                  
                  {/* KOORDINAT GPS */}
                  <div className="mt-4 py-2 px-3 bg-slate-50 border rounded-xl flex flex-col gap-1 text-center">
                    <span className="text-[8px] font-black text-blue-500 uppercase">Precision GPS</span>
                    <p className="text-[11px] font-mono font-bold bg-white px-2 py-1 rounded border shadow-inner">
                      {Number(m.latitude).toFixed(6)}, {Number(m.longitude).toFixed(6)}
                    </p>
                  </div>

                  {/* METADATA DINAMIS */}
                  {m.metadata && (
                    <div className="mt-4 space-y-2">
                      <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest text-center">Specifications</p>
                      {Object.entries(typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata).map(([key, value]) => (
                        <div key={key} className="flex justify-between text-[10px] border-b pb-1.5 transition-colors hover:bg-slate-50/50 px-1">
                          <span className="text-slate-400 font-bold uppercase">{key.replace('_', ' ')}</span>
                          <span className="text-slate-900 font-black italic">{value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-[11px] mt-4 text-slate-400 italic border-t pt-3"><span className="mr-1.5">📍</span>{m.address}</p>
                </div>
              </Popup>
            </Marker>
          ))}
          {tempCoords && !editId && <Marker position={[tempCoords.lat, tempCoords.lng]} />}
        </MapContainer>
        <ModalForm show={showForm} onClose={closeForm} formData={formData} setFormData={setFormData} onSave={handleSave} isEdit={!!editId} categories={categories} />
      </div>
    </div>
  );
};

export default BaliMap;
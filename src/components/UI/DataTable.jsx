import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ModalForm from '../UI/ModalForm';
import { Search, Map as MapIcon, Edit2, Trash2, LayoutGrid } from 'lucide-react';

const DataRow = ({ m, index, isNewGroup, onEdit, onDelete }) => (
  <tr className={`hover:bg-slate-50/80 transition-all group border-b border-slate-100 
    ${isNewGroup ? 'border-t-4 border-slate-300 mt-4' : ''}`}>
    <td className="p-6 text-[10px] font-black text-slate-300 tracking-tighter">{String(index + 1).padStart(2, '0')}</td>
    <td className="p-6">
      <div className="flex items-center gap-4">
        {/* Thumbnail Kecil */}
        <div className="w-12 h-12 rounded-2xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
          <img src={m.image_url || 'https://images.unsplash.com/photo-1509042239860-f550ce710b93'} 
               className="w-full h-full object-cover" alt="" />
        </div>
        <div>
          <p className="font-black text-slate-800 text-sm uppercase italic leading-none mb-1">{m.name}</p>
          <span className="text-[8px] px-2 py-1 rounded-lg text-white font-black uppercase tracking-widest shadow-sm" 
                style={{ backgroundColor: m.color }}>{m.category_name}</span>
        </div>
      </div>
    </td>
    <td className="p-6">
      <div className="bg-slate-50 px-4 py-2 rounded-2xl border border-slate-100 inline-block font-mono text-[10px] font-bold text-slate-500">
        <p className="flex justify-between gap-4"><span>LAT:</span> <span className="text-slate-800">{Number(m.latitude).toFixed(6)}</span></p>
        <p className="flex justify-between gap-4"><span>LNG:</span> <span className="text-slate-800">{Number(m.longitude).toFixed(6)}</span></p>
      </div>
    </td>
    <td className="p-6">
      <div className="flex flex-wrap gap-1.5 max-w-xs">
        {m.metadata ? Object.entries(typeof m.metadata === 'string' ? JSON.parse(m.metadata) : m.metadata).map(([k, v]) => (
          <div key={k} className="bg-white px-2.5 py-1 rounded-lg border border-slate-100 text-[9px] font-bold shadow-sm">
            <span className="text-slate-400 uppercase mr-1">{k.replace('_', ' ')}:</span> 
            <span className="text-slate-700 italic uppercase">{v}</span>
          </div>
        )) : <span className="text-[9px] text-slate-200 font-black uppercase">No Specs</span>}
      </div>
    </td>
    <td className="p-6">
      <div className="flex justify-end gap-2">
        <button onClick={() => onEdit(m)} className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all shadow-sm">
          <Edit2 size={14} />
        </button>
        <button onClick={() => onDelete(m.id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-600 hover:text-white transition-all shadow-sm">
          <Trash2 size={14} />
        </button>
      </div>
    </td>
  </tr>
);

const DataTable = ({ markers, groups, categories, fetchData, onDelete }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [selectedPoint, setSelectedPoint] = useState({});

  const handleEdit = (item) => {
    setSelectedPoint({ 
      ...item, 
      metadata: typeof item.metadata === 'string' ? JSON.parse(item.metadata) : (item.metadata || {}) 
    });
    setShowModal(true);
  }

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`http://localhost:5000/api/points/${selectedPoint.id}`, { 
        ...selectedPoint, 
        metadata: JSON.stringify(selectedPoint.metadata) 
      });
      setShowModal(false);
      fetchData();
      alert("Data Terperbarui!");
    } catch (err) { console.error(err); }
  };

  const filteredData = useMemo(() => {
    return [...markers]
      .sort((a, b) => a.group_id - b.group_id)
      .filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [markers, searchTerm]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-10 font-sans">
      <div className="max-w-7xl mx-auto">
        <header className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
              Control <span className="text-blue-600">Center</span>
            </h1>
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-[0.3em] mt-3">Sistem Inventori Spasial Bali</p>
          </div>
          <button onClick={() => navigate('/')} className="flex items-center gap-2 bg-white border border-slate-200 px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-sm hover:shadow-md transition-all">
            <MapIcon size={14} /> Kembali ke Peta
          </button>
        </header>

        {/* STATS SECTION */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-10">
          <div className="bg-slate-900 p-6 rounded-[35px] text-white flex flex-col justify-center shadow-xl">
            <p className="text-[9px] font-black uppercase opacity-50 tracking-widest mb-1">Database Size</p>
            <h3 className="text-3xl font-black italic">{markers.length} <span className="text-[10px] not-italic opacity-40">LOC</span></h3>
          </div>
          {groups?.map(g => (
            <div key={g.id} className="bg-white p-6 rounded-[35px] border border-slate-100 shadow-sm flex flex-col justify-center">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter mb-1">{g.name}</p>
              <h3 className="text-2xl font-black text-slate-800">{markers.filter(m => m.group_id === g.id).length}</h3>
            </div>
          ))}
        </div>

        {/* TABLE SECTION */}
        <div className="bg-white rounded-[45px] shadow-[0_40px_80px_-20px_rgba(0,0,0,0.05)] overflow-hidden border border-slate-100">
          <div className="p-8 flex justify-between items-center bg-white border-b border-slate-50">
            <div className="relative w-96 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Cari lokasi objek..." 
                className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500/20 transition-all" 
                onChange={e => setSearchTerm(e.target.value)} 
              />
            </div>
            <div className="flex items-center gap-2 bg-blue-50 px-4 py-2 rounded-xl border border-blue-100">
              <LayoutGrid size={12} className="text-blue-600" />
              <span className="text-[9px] font-black text-blue-600 uppercase tracking-widest">Tabular View</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50/50 text-[9px] font-black uppercase text-slate-400 tracking-[0.2em]">
                <tr>
                  <th className="p-6">ID</th>
                  <th className="p-6">Objek Informasi</th>
                  <th className="p-6">Koordinat GPS</th>
                  <th className="p-6">Spesifikasi Metadata</th>
                  <th className="p-6 text-right">Manajemen</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((m, i) => (
                  <DataRow 
                    key={m.id} m={m} index={i} 
                    isNewGroup={i > 0 && m.group_id !== filteredData[i - 1].group_id} 
                    onEdit={handleEdit} onDelete={onDelete} 
                  />
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <ModalForm 
          show={showModal} onClose={() => setShowModal(false)} 
          formData={selectedPoint} setFormData={setSelectedPoint} 
          categories={categories} onSave={handleUpdate} isEdit 
        />
      </div>
    </div>
  );
};

export default DataTable;
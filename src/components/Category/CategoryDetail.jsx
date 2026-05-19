import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, ArrowLeft, CameraOff, UtensilsCrossed, Navigation } from 'lucide-react';

const CategoryDetail = ({ markers, groups }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const currentGroup = groups.find(g => String(g.id) === String(id));
  const filteredMarkers = markers.filter(m => String(m.group_id) === String(id));
  const themeColor = filteredMarkers[0]?.color || '#2563eb';

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans pb-20">
      {/* HERO HEADER */}
      <div
        className="relative h-[350px] flex items-center justify-center overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${themeColor} 0%, #1e293b 100%)` }}
      >
        <div className="relative z-10 text-center px-6">
          <button
            onClick={() => navigate('/')}
            className="mb-6 inline-flex items-center gap-2 text-[10px] font-black text-white bg-white/10 px-6 py-3 rounded-full backdrop-blur-xl border border-white/20 hover:bg-white/20 transition-all uppercase tracking-widest"
          >
            <ArrowLeft size={14} /> Kembali ke Peta
          </button>
          <h1 className="text-6xl md:text-7xl font-black text-white tracking-tighter uppercase italic drop-shadow-2xl">
            {currentGroup?.name || 'EXPLORE'}
          </h1>
          <p className="mt-4 text-white/60 text-[10px] font-bold uppercase tracking-[0.4em]">
            {filteredMarkers.length} Titik Lokasi Terverifikasi
          </p>
        </div>
      </div>

      {/* GRID CONTENT */}
      <div className="max-w-7xl mx-auto px-6 -mt-16 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredMarkers.map(m => {
            const meta = typeof m.metadata === 'string' ? JSON.parse(m.metadata) : (m.metadata || {});
            return (
              <div
                key={m.id}
                className="group bg-white rounded-[45px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.05)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.1)] hover:-translate-y-3 transition-all duration-500 border border-slate-100 flex flex-col"
              >
                {/* IMAGE */}
                <div className="relative h-64 w-full overflow-hidden bg-slate-100 flex-shrink-0">
                  {m.image_url ? (
                    <img
                      src={m.image_url}
                      alt={m.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1509042239860-f550ce710b93'; }}
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-2">
                      <CameraOff size={32} />
                      <span className="text-[9px] font-black uppercase tracking-widest">No Image</span>
                    </div>
                  )}
                  <div className="absolute top-6 right-6">
                    <span className="px-4 py-2 rounded-full text-[8px] text-white font-black uppercase tracking-widest shadow-lg" style={{ backgroundColor: m.color }}>
                      {m.category_name}
                    </span>
                  </div>
                </div>

                <div className="p-8 flex flex-col flex-grow">
                  <h3 className="text-xl font-black text-slate-800 leading-tight uppercase italic group-hover:text-blue-600 transition-colors">
                    {m.name}
                  </h3>

                  <div className="flex items-start gap-2 mt-3 mb-6">
                    <MapPin size={14} className="text-blue-500 mt-0.5 flex-shrink-0" />
                    <p className="text-[11px] text-slate-400 font-medium leading-relaxed italic">
                      {m.address || 'Lokasi strategis di Bali.'}
                    </p>
                  </div>

                  {/* INFORMASI */}
                  {Object.keys(meta).length > 0 && (
                    <div className="space-y-2 pt-6 border-t border-slate-50">
                      <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em] mb-3">Informasi Lengkap</p>
                      {Object.entries(meta).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center bg-[#F8FAFC] p-3 rounded-2xl border border-slate-50">
                          <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">{key.replace(/_/g, ' ')}</span>
                          <span className="text-[10px] font-black text-slate-800 uppercase italic">{value}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* ACTIONS */}
                  <div className="flex gap-3 mt-8">
                    <button
                      onClick={() => navigate(`/?lat=${m.latitude}&lng=${m.longitude}&open=${m.id}`)}
                      className="flex-1 py-4 bg-slate-900 text-white rounded-[25px] text-[9px] font-black hover:bg-slate-700 shadow-lg transition-all uppercase tracking-[0.1em]"
                    >
                      Lihat di Peta
                    </button>
                    <button
                      onClick={() => navigate(`/?nav_lat=${m.latitude}&nav_lng=${m.longitude}`)}
                      className="flex-1 py-4 bg-blue-600 text-white rounded-[25px] text-[9px] font-black hover:bg-blue-700 shadow-lg transition-all uppercase tracking-[0.1em] flex items-center justify-center gap-1"
                    >
                      <Navigation size={11} /> Navigasi
                    </button>
                  </div>
                  <button
                    onClick={() => navigate(`/menu/${m.id}`)}
                    className="w-full mt-3 py-3.5 rounded-[25px] text-[9px] font-black shadow-lg transition-all uppercase tracking-[0.1em] flex items-center justify-center gap-2"
                    style={{ backgroundColor: m.color, color: 'white' }}
                  >
                    <UtensilsCrossed size={12} /> Lihat Menu
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default CategoryDetail;

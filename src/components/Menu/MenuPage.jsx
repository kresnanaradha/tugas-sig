import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, CameraOff, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import axios from 'axios';

const MenuPage = ({ markers, isLoggedIn }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [menuItems, setMenuItems] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ nama: '', deskripsi: '', harga: '', kategori: '' });

  const resto = markers.find(m => String(m.id) === String(id));

  const fetchMenu = () => {
    axios.get(`http://localhost:5000/api/menu/${id}`)
      .then(res => setMenuItems(res.data))
      .catch(err => console.error(err));
  };

  useEffect(() => { fetchMenu(); }, [id]);

  const handleAdd = async (e) => {
    e.preventDefault();
    await axios.post('http://localhost:5000/api/menu', { ...form, point_id: id });
    setForm({ nama: '', deskripsi: '', harga: '', kategori: '' });
    setShowForm(false);
    fetchMenu();
  };

  const handleDelete = async (itemId) => {
    if (!window.confirm('Hapus menu ini?')) return;
    await axios.delete(`http://localhost:5000/api/menu/${itemId}`);
    fetchMenu();
  };

  if (!resto) return (
    <div className="h-screen flex items-center justify-center bg-slate-950 font-sans">
      <div className="text-center">
        <p className="text-white/40 text-sm uppercase tracking-widest">Restoran tidak ditemukan</p>
        <button onClick={() => navigate(-1)} className="mt-6 text-[10px] font-black text-white/50 hover:text-white uppercase tracking-widest transition-colors">
          <ArrowLeft size={12} className="inline mr-1" /> Kembali
        </button>
      </div>
    </div>
  );

  // Kelompokkan menu berdasarkan kategori
  const grouped = menuItems.reduce((acc, item) => {
    const key = item.kategori || 'Lainnya';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-950 font-sans pb-24">

      {/* HERO */}
      <div
        className="relative h-[280px] flex flex-col items-center justify-center overflow-hidden"
        style={{ background: `linear-gradient(135deg, ${resto.color} 0%, #0f172a 100%)` }}
      >
        {resto.image_url && (
          <img src={resto.image_url} alt={resto.name} className="absolute inset-0 w-full h-full object-cover opacity-20" />
        )}
        <div className="relative z-10 text-center px-6">
          <button
            onClick={() => navigate(-1)}
            className="mb-5 inline-flex items-center gap-2 text-[10px] font-black text-white/50 hover:text-white uppercase tracking-widest transition-colors"
          >
            <ArrowLeft size={14} /> Kembali
          </button>
          <span className="block w-fit mx-auto text-[9px] font-black text-white px-4 py-1.5 rounded-full uppercase tracking-widest mb-3" style={{ backgroundColor: resto.color }}>
            {resto.category_name}
          </span>
          <h1 className="text-4xl font-black text-white uppercase italic tracking-tighter drop-shadow-xl">{resto.name}</h1>
          <p className="mt-2 text-white/40 text-[10px] flex items-center justify-center gap-1">
            <MapPin size={10} /> {resto.address}
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 py-10 space-y-10">

        {/* Kosong */}
        {menuItems.length === 0 && (
          <div className="text-center py-16">
            <UtensilsCrossed size={40} className="text-white/10 mx-auto mb-4" />
            <p className="text-white/30 text-sm uppercase tracking-widest">Belum ada menu ditambahkan</p>
          </div>
        )}

        {/* Daftar menu per kategori */}
        {Object.entries(grouped).map(([kategori, items]) => (
          <section key={kategori}>
            <h2 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] border-b border-white/10 pb-3 mb-5">
              {kategori}
            </h2>
            <div className="space-y-4">
              {items.map(item => (
                <div key={item.id} className="flex items-start justify-between gap-4 group">
                  <div className="flex-1">
                    <h3 className="font-black text-white text-base uppercase italic">{item.nama}</h3>
                    {item.deskripsi && (
                      <p className="text-white/40 text-[11px] mt-0.5 leading-relaxed">{item.deskripsi}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    {item.harga && (
                      <span className="text-[11px] font-black text-yellow-400">{item.harga}</span>
                    )}
                    {isLoggedIn && (
                      <button onClick={() => handleDelete(item.id)} className="text-white/20 hover:text-red-400 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {/* Form tambah menu (admin only) */}
        {isLoggedIn && (
          <div className="pt-4 border-t border-white/10">
            {!showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="w-full py-3.5 rounded-2xl border border-dashed border-white/20 text-white/40 hover:text-white hover:border-white/40 text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
              >
                <Plus size={13} /> Tambah Menu
              </button>
            ) : (
              <form onSubmit={handleAdd} className="space-y-3">
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest mb-4">Tambah Item Menu</p>
                {[
                  { key: 'nama', placeholder: 'Nama Menu *', required: true },
                  { key: 'deskripsi', placeholder: 'Deskripsi (opsional)' },
                  { key: 'harga', placeholder: 'Harga (misal: Rp 45.000)' },
                  { key: 'kategori', placeholder: 'Kategori (misal: Minuman, Makanan)' },
                ].map(({ key, placeholder, required }) => (
                  <input
                    key={key}
                    required={!!required}
                    value={form[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white text-[12px] placeholder-white/30 outline-none focus:border-white/30"
                  />
                ))}
                <div className="flex gap-3 pt-2">
                  <button type="submit" className="flex-1 py-3 bg-white text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all">
                    Simpan
                  </button>
                  <button type="button" onClick={() => setShowForm(false)} className="px-5 py-3 border border-white/20 text-white/50 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all">
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Tombol peta */}
        <button
          onClick={() => navigate(`/?lat=${resto.latitude}&lng=${resto.longitude}&open=${resto.id}`)}
          className="w-full py-4 bg-white/10 text-white rounded-[25px] text-[9px] font-black hover:bg-white/20 transition-all uppercase tracking-[0.1em]"
        >
          Lihat di Peta
        </button>
      </div>
    </div>
  );
};

export default MenuPage;

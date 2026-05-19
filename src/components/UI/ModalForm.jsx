import React from 'react';

const metadataConfig = {
  1: [
    { key: 'fasilitas', label: 'Fasilitas', placeholder: 'e.g. WiFi, AC, Coworking' },
    { key: 'signature', label: 'Signature Drink', placeholder: 'e.g. Single Origin V60' },
    { key: 'biji_utama', label: 'Biji Utama', placeholder: 'e.g. Flores Bajawa' },
    { key: 'jam_operasional', label: 'Jam Buka', placeholder: 'e.g. 07.00 - 22.00' },
    { key: 'kisaran_harga', label: 'Kisaran Harga', placeholder: 'e.g. Rp25.000 - Rp60.000' },
    { key: 'wifi', label: 'WiFi Tersedia?', placeholder: 'e.g. Ya / Tidak' }
  ],
  2: [
    { key: 'view', label: 'Pemandangan', placeholder: 'e.g. Cliff & Sunset View' },
    { key: 'kapasitas', label: 'Kapasitas', placeholder: 'e.g. 80 Tamu' },
    { key: 'halal_status', label: 'Status Halal', placeholder: 'e.g. Pork Served / Halal' },
    { key: 'menu_andalan', label: 'Menu Andalan', placeholder: 'e.g. Seafood Paella' },
    { key: 'kisaran_harga', label: 'Kisaran Harga', placeholder: 'e.g. Rp50.000 - Rp200.000' },
    { key: 'reservasi', label: 'Reservasi', placeholder: 'e.g. Wajib / Tidak Perlu' }
  ],
  3: [
    { key: 'varian_rasa', label: 'Varian Rasa', placeholder: 'e.g. 48 Rasa Italia' },
    { key: 'best_flavor', label: 'Rasa Terpopuler', placeholder: 'e.g. Pistachio Brioche' },
    { key: 'tipe_bahan', label: 'Bahan Utama', placeholder: 'e.g. Impor & Lokal' },
    { key: 'bebas_gluten', label: 'Bebas Gluten?', placeholder: 'e.g. Tersedia Sebagian' },
    { key: 'kisaran_harga', label: 'Kisaran Harga', placeholder: 'e.g. Rp15.000 - Rp50.000' },
    { key: 'take_away', label: 'Take Away?', placeholder: 'e.g. Tersedia / Tidak' }
  ],
  4: [
    { key: 'tipe_minuman', label: 'Tipe Minuman', placeholder: 'e.g. Cold Pressed Juice' },
    { key: 'vegan_friendly', label: 'Vegan Friendly?', placeholder: 'e.g. Ya / Tidak' },
    { key: 'signature', label: 'Menu Signature', placeholder: "e.g. Surfer's Detox" },
    { key: 'detox_package', label: 'Paket Detox', placeholder: 'e.g. Tersedia 3 Hari / Tidak' },
    { key: 'kisaran_harga', label: 'Kisaran Harga', placeholder: 'e.g. Rp20.000 - Rp80.000' },
    { key: 'live_music', label: 'Live Music?', placeholder: 'e.g. Setiap Jum-Sab / Tidak' }
  ]
};

const InputField = ({ label, value, onChange, placeholder, type = "input" }) => (
  <div className="mb-4 text-left">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
    {type === "textarea" ? (
      <textarea
        className="w-full mt-1 p-3 bg-slate-50 border rounded-xl text-sm min-h-[80px] outline-none focus:ring-2 focus:ring-blue-500/20"
        value={value || ''}
        onChange={e => onChange(e.target.value)}
      />
    ) : (
      <input
        className="w-full mt-1 p-3 bg-slate-50 border rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-blue-500/20"
        placeholder={placeholder}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
      />
    )}
  </div>
);

const ModalForm = ({ show, onClose, formData, setFormData, categories, onSave, isEdit }) => {
  if (!show) return null;

  const { name, category_id, address, metadata, image_url } = formData;

  const selectedCategory = categories.find(c => String(c.id) === String(category_id));
  const groupId = selectedCategory?.group_id;
  const fields = metadataConfig[groupId] || [];

  const update = (key, val) => setFormData(p => ({ ...p, [key]: val }));
  const handleMeta = (key, val) => update('metadata', { ...(metadata || {}), [key]: val });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[2000] flex items-center justify-center p-4">
      <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden border border-white/20">
        <header className="bg-blue-600 p-6 text-white text-center">
          <h2 className="text-xl font-bold italic uppercase">{isEdit ? 'Edit Lokasi' : 'Tambah Lokasi Baru'}</h2>
        </header>

        <form onSubmit={onSave} className="p-8 space-y-2 max-h-[80vh] overflow-y-auto">
          <InputField label="Nama Tempat" value={name} onChange={v => update('name', v)} />

          <div className="mb-4 text-left">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kategori</label>
            <select
              className="w-full mt-1 p-3 bg-slate-50 border rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
              value={category_id || ''}
              onChange={e => {
                update('category_id', e.target.value);
                update('metadata', {});
              }}
            >
              <option value="">Pilih Kategori</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <InputField
            label="URL Foto"
            value={image_url}
            onChange={v => update('image_url', v)}
            placeholder="https://images.unsplash.com/..."
          />

          {fields.length > 0 && (
            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3 my-4">
              <p className="text-[9px] font-black text-blue-400 uppercase text-center tracking-widest italic">Informasi Lengkap</p>
              {fields.map(f => (
                <div key={f.key} className="text-left">
                  <label className="text-[9px] font-bold text-slate-400 uppercase ml-1">{f.label}</label>
                  <input
                    className="w-full p-2.5 bg-white border border-blue-100 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-400"
                    placeholder={f.placeholder || ''}
                    value={metadata?.[f.key] || ''}
                    onChange={e => handleMeta(f.key, e.target.value)}
                  />
                </div>
              ))}
            </div>
          )}

          <InputField label="Alamat" value={address} onChange={v => update('address', v)} type="textarea" />

          <div className="flex gap-3 pt-4">
            <button type="submit" className="flex-1 bg-blue-600 text-white font-black py-4 rounded-2xl uppercase text-[11px] italic tracking-widest transition-all hover:bg-blue-700 active:scale-95">
              Simpan
            </button>
            <button type="button" onClick={onClose} className="flex-1 bg-slate-100 text-slate-500 font-black py-4 rounded-2xl uppercase text-[11px] italic tracking-widest hover:bg-slate-200 active:scale-95">
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModalForm;

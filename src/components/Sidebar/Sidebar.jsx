import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ChevronRight, 
  LayoutDashboard, 
  LogOut, 
  LogIn, 
  UtensilsCrossed, 
  Coffee, 
  IceCream, 
  GlassWater,
  ChefHat
} from 'lucide-react';

// Helper untuk memberikan ikon yang sesuai dengan rumpun kuliner
const getGroupIcon = (id) => {
  const icons = {
    '1': <Coffee size={22} />,        // Coffee Shop
    '2': <UtensilsCrossed size={22} />, // Restoran
    '3': <IceCream size={22} />,       // Jajanan & Dessert
    '4': <GlassWater size={22} />      // Bar & Healthy Drinks
  };
  return icons[String(id)] || <ChefHat size={22} />;
};

const Sidebar = ({ groups, selectedGroup, onGroupChange, isLoggedIn, setIsLoggedIn }) => {
  const navigate = useNavigate();

  return (
    <aside className="w-[380px] h-screen bg-white flex flex-col border-r shadow-2xl z-[1001] font-sans">
      
      {/* 1. BRAND HEADER */}
      <div className="p-8 pb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-900 rounded-2xl shadow-lg shadow-slate-200">
            <ChefHat size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-800 tracking-tighter uppercase leading-none">
              SIG <span className="text-blue-600">KULINER</span>
            </h1>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-1">Eksplorasi Rasa di Bali</p>
          </div>
        </div>
      </div>

      {/* 2. QUICK ACTIONS (LOGIN/ADMIN) */}
      <div className="px-8 mb-6">
        {!isLoggedIn ? (
          <button onClick={() => navigate('/login')} className="w-full py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-2">
            <LogIn size={14} /> Login Admin
          </button>
        ) : (
          <div className="flex gap-2">
            <button onClick={() => navigate('/table')} className="flex-1 py-3 rounded-xl bg-blue-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-blue-100 hover:bg-blue-700 transition-all flex items-center justify-center gap-2">
              <LayoutDashboard size={14} /> Panel Data
            </button>
            <button onClick={() => setIsLoggedIn(false)} className="px-4 py-3 rounded-xl border border-red-100 text-red-500 hover:bg-red-50 transition-all">
              <LogOut size={14} />
            </button>
          </div>
        )}
      </div>

      {/* 3. SEARCH/FILTER SECTION */}
      <div className="px-8 mb-4">
        <div className="bg-slate-50 p-1.5 rounded-2xl border border-slate-100 flex">
          <select 
            className="w-full bg-transparent px-4 py-2 text-xs font-bold text-slate-600 outline-none cursor-pointer appearance-none"
            value={selectedGroup}
            onChange={(e) => onGroupChange(e.target.value)}
          >
            <option value="">Semua Jenis Kuliner</option>
            {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
          </select>
        </div>
      </div>

      {/* 4. CATEGORY LIST */}
      <div className="flex-1 overflow-y-auto px-8 py-4 space-y-4 custom-scrollbar">
        <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em] px-1">Menu Utama</p>
        
        {groups.map((group) => (
          <div 
            key={group.id} 
            onClick={() => navigate(`/category/${group.id}`)}
            className="group relative p-5 bg-white rounded-[32px] border border-slate-100 hover:border-blue-500 hover:shadow-[0_20px_40px_rgba(0,0,0,0.04)] transition-all cursor-pointer overflow-hidden"
          >
            <div className="flex items-center gap-4 relative z-10">
              {/* Icon Container */}
              <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-all duration-300">
                {getGroupIcon(group.id)}
              </div>
              
              <div className="flex-1">
                <h4 className="font-black text-slate-800 text-base tracking-tight uppercase italic group-hover:text-blue-600 transition-colors">
                  {group.name}
                </h4>
                <p className="text-[10px] text-slate-400 font-bold uppercase opacity-60">
                  Lihat Katalog
                </p>
              </div>
              
              <ChevronRight size={18} className="text-slate-200 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
            </div>

            {/* Subtle Gradient Hover Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-50/0 to-blue-50/50 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
        ))}
      </div>
    </aside>
  );
};

export default Sidebar;
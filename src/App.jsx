import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import axios from 'axios';
import BaliMap from './components/Map/Map';
import Login from './components/Auth/Login';
import DataTable from './components/UI/DataTable';
import CategoryDetail from './components/Category/CategoryDetail';
import MenuPage from './components/Menu/MenuPage';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [markers, setMarkers] = useState([]);
  const [groups, setGroups] = useState([]);
  const [categories, setCategories] = useState([]); // 1. Tambahkan state categories

  // 2. Fungsi tarik semua data dari API
  const fetchData = async () => {
    try {
      const resPoints = await axios.get('http://localhost:5000/api/points');
      const resGroups = await axios.get('http://localhost:5000/api/groups');
      const resCats = await axios.get('http://localhost:5000/api/categories'); // Pastikan endpoint ini ada di backend
      
      setMarkers(resPoints.data);
      setGroups(resGroups.data);
      setCategories(resCats.data); // Simpan ke state
    } catch (err) {
      console.error("Gagal mengambil data:", err);
    }
  };

  const removeMarker = async (id) => {
    if (window.confirm("Apakah Anda yakin ingin menghapus lokasi ini?")) {
      try {
        await axios.delete(`http://localhost:5000/api/points/${id}`);
        fetchData(); // Refresh data otomatis
      } catch (err) {
        console.error("Gagal menghapus:", err);
        alert("Gagal menghapus data.");
      }
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <Router>
      <Routes>
        {/* Halaman Utama: Peta */}
        <Route path="/" element={
          <BaliMap 
            isLoggedIn={isLoggedIn} 
            setIsLoggedIn={setIsLoggedIn} 
            markers={markers} 
            groups={groups} 
            fetchData={fetchData} 
          />
        } />
        
        {/* Halaman Menu Kuliner */}
        <Route path="/menu/:id" element={<MenuPage markers={markers} isLoggedIn={isLoggedIn} />} />

        {/* Halaman Login */}
        <Route path="/login" element={<Login setIsLoggedIn={setIsLoggedIn} />} />

        {/* Halaman Portal Kategori */}
        <Route path="/category/:id" element={
          <CategoryDetail markers={markers} groups={groups} />
        } />
        
        {/* Halaman Admin Tabular */}
        <Route 
          path="/table" 
          element={
            isLoggedIn ? (
              <DataTable 
                markers={markers} 
                groups={groups} 
                categories={categories} // Sekarang variabel ini sudah terdefinisi
                fetchData={fetchData} 
                onDelete={removeMarker} 
              />
            ) : (
              <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
                <h1 className="text-2xl font-bold text-slate-800 italic uppercase">Akses <span className="text-red-500">Ditolak</span></h1>
                <p className="text-slate-500 mt-2 font-medium">Silakan login sebagai admin untuk mengelola database.</p>
                <Link to="/login" className="mt-8 bg-blue-600 text-white px-8 py-3 rounded-[20px] font-black text-xs uppercase tracking-widest shadow-xl shadow-blue-100 hover:scale-105 transition-all">
                  Ke Halaman Login
                </Link>
              </div>
            )
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
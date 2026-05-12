import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Login = ({ setIsLoggedIn }) => {
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/login', loginData);
      if (res.data.success) {
        setIsLoggedIn(true);
        navigate('/');
      }
    } catch (err) {
      setError('Username atau Password salah!');
    }
  };

  return (
    <div className="h-screen w-screen flex items-center justify-center bg-slate-100 font-sans">
      <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-600">SIG BALI</h1>
          <p className="text-slate-400 text-sm mt-2">Login Admin untuk Kelola Data Spasial</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Username</label>
            <input 
              type="text" 
              className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="Masukkan username"
              onChange={(e) => setLoginData({...loginData, username: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <input 
              type="password" 
              className="w-full mt-1 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              placeholder="••••••••"
              onChange={(e) => setLoginData({...loginData, password: e.target.value})}
              required
            />
          </div>
          
          {error && <p className="text-red-500 text-xs italic text-center">{error}</p>}

          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-95">
            MASUK KE SISTEM
          </button>
          
          <button 
            type="button" 
            onClick={() => navigate('/')}
            className="w-full text-slate-400 text-xs font-bold hover:text-slate-600 transition-colors"
          >
            KEMBALI KE PETA
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
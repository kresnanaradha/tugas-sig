import L from 'leaflet';
import { renderToString } from 'react-dom/server';
import { 
  Coffee, 
  UtensilsCrossed, 
  IceCream, 
  GlassWater, 
  ChefHat 
} from 'lucide-react';

/**
 * 1. Helper untuk mengambil Ikon Lucide berdasarkan ID Kategori.
 * Ini memastikan icon di Peta sama dengan di Sidebar & Form.
 */
const getLucideIcon = (categoryId) => {
  const iconProps = { size: 16, color: "white", strokeWidth: 2.5 };
  
  const icons = {
    '1': <Coffee {...iconProps} />,         // Specialty Coffee
    '2': <ChefHat {...iconProps} />,         // Bakery
    '3': <UtensilsCrossed {...iconProps} />, // Fine Dining
    '4': <ChefHat {...iconProps} />,         // Warung Lokal
    '5': <IceCream {...iconProps} />,        // Gelato
    '6': <GlassWater {...iconProps} />       // Healthy Drinks
  };

  // Default icon jika ID tidak ditemukan
  return icons[String(categoryId)] || <UtensilsCrossed {...iconProps} />;
};

/**
 * 2. Fungsi Utama untuk membuat DivIcon kustom dengan warna dinamis 
 * dan Logo/Icon di tengahnya.
 */
export const getIcon = (categoryId, dbColor) => {
  // Mengambil komponen React Lucide Icon
  const reactIcon = getLucideIcon(categoryId);
  
  // Mengubah komponen React menjadi string HTML agar bisa dibaca Leaflet
  const iconHtml = renderToString(reactIcon);
  
  // Gunakan warna dari DB, atau default biru jika kosong
  const markerColor = dbColor || '#3b82f6';

  return L.divIcon({
    className: "custom-fnb-marker", // Beri class untuk CSS jika perlu
    html: `
      <div style="position: relative; width: 40px; height: 40px;">
        <div style="
          background-color: ${markerColor}; 
          width: 36px; 
          height: 36px; 
          border-radius: 50% 50% 50% 0; 
          transform: rotate(-45deg); 
          position: absolute;
          top: 0; left: 2px;
          border: 3px solid white; 
          box-shadow: 0 4px 10px rgba(0,0,0,0.3);
          z-index: 1;
        "></div>
        
        <div style="
          position: absolute;
          top: 8px; left: 10px;
          width: 20px;
          height: 20px;
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 2; /* Di atas tear-drop */
        ">
          ${iconHtml} </div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 40], // Titik jangkar di ujung bawah tengah
    popupAnchor: [0, -40]  // Popup muncul tepat di atas marker
  });
};

// Ikon khusus untuk lokasi baru (Gold dengan icon Chef Hat)
export const iconLokasiBaru = getIcon('0', '#FFD700');
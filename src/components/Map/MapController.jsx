import { useMap } from 'react-leaflet';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const MapController = ({ targetMarker }) => {
  const map = useMap();
  const [searchParams] = useSearchParams();

  // Ambil koordinat dari URL jika ada (hasil klik dari Category Detail)
  const latUrl = searchParams.get('lat');
  const lngUrl = searchParams.get('lng');

  useEffect(() => {
    // Prioritas: Jika ada targetMarker (klik dari Sidebar)
    if (targetMarker) {
      map.flyTo(
        [targetMarker.latitude, targetMarker.longitude], 
        16, 
        { animate: true, duration: 1.5 }
      );
    } 
    // Jika tidak ada targetMarker, cek apakah ada koordinat di URL
    else if (latUrl && lngUrl) {
      map.flyTo(
        [parseFloat(latUrl), parseFloat(lngUrl)], 
        16, 
        { animate: true, duration: 2 }
      );
    }
  }, [targetMarker, latUrl, lngUrl, map]);

  return null;
};

export default MapController;
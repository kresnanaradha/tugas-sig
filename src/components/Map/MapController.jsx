import { useMap, CircleMarker } from 'react-leaflet';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const MapController = ({ targetMarker, markers = [] }) => {
  const map = useMap();
  const [searchParams] = useSearchParams();

  const latUrl = searchParams.get('lat');
  const lngUrl = searchParams.get('lng');
  const openId = searchParams.get('open');

  useEffect(() => {
    if (targetMarker) {
      map.flyTo([targetMarker.latitude, targetMarker.longitude], 16, { animate: true, duration: 1.5 });
    } else if (latUrl && lngUrl) {
      map.flyTo([parseFloat(latUrl), parseFloat(lngUrl)], 16, { animate: true, duration: 2 });
    }
  }, [targetMarker, latUrl, lngUrl, map]);

  const highlighted = openId ? markers.find(m => String(m.id) === String(openId)) : null;
  if (!highlighted) return null;

  return (
    <CircleMarker
      center={[Number(highlighted.latitude), Number(highlighted.longitude)]}
      radius={30}
      pathOptions={{
        color: highlighted.color || '#3b82f6',
        fillColor: highlighted.color || '#3b82f6',
        fillOpacity: 0.18,
        weight: 3,
      }}
    />
  );
};

export default MapController;

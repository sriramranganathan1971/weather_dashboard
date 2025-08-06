import React, { useState, useEffect, useRef } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const MapContainer = ({ 
  polygons = [], 
  onPolygonCreate = () => {},
  timelinePosition = 0,
  temperatureData = {},
  className = ''
}) => {
  const mapRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawingMode, setDrawingMode] = useState(null);
  const [currentPolygon, setCurrentPolygon] = useState([]);
  const [mapCenter] = useState({ lat: 11.1271, lng: 78.6569 });
  const [zoomLevel, setZoomLevel] = useState(7);

  // Mock temperature overlay data based on timeline position
  const getTemperatureForTime = (hour) => {
    const baseTemp = 25;
    const variation = Math.sin((hour / 24) * Math.PI * 2) * 8;
    const randomFactor = Math.random() * 4 - 2;
    return baseTemp + variation + randomFactor;
  };

  const getTemperatureColor = (temp) => {
    if (temp < 20) return '#1890ff'; // Cold - blue
    if (temp > 35) return '#ff4d4f'; // Hot - red
    return '#faad14'; // Moderate - yellow
  };

  const handleMapClick = (event) => {
    if (!isDrawing) return;

    const rect = mapRef?.current?.getBoundingClientRect();
    const x = event.clientX - rect?.left;
    const y = event.clientY - rect?.top;
    
    // Convert pixel coordinates to lat/lng (simplified)
    const lat = mapCenter?.lat + ((rect?.height / 2 - y) / rect?.height) * 10;
    const lng = mapCenter?.lng + ((x - rect?.width / 2) / rect?.width) * 10;

    const newPoint = { lat, lng, x, y };
    setCurrentPolygon(prev => [...prev, newPoint]);
  };

  const completePolygon = () => {
    if (currentPolygon?.length >= 3) {
      const polygonId = `polygon_${Date.now()}`;
      const centroid = calculateCentroid(currentPolygon);
      const temperature = getTemperatureForTime(timelinePosition);
      
      onPolygonCreate({
        id: polygonId,
        name: `Region ${polygons?.length + 1}`,
        coordinates: currentPolygon,
        centroid,
        temperature,
        status: temperature > 35 ? 'warning' : 'normal',
        createdAt: new Date()
      });
    }
    
    setCurrentPolygon([]);
    setIsDrawing(false);
    setDrawingMode(null);
  };

  const calculateCentroid = (points) => {
    const lat = points?.reduce((sum, p) => sum + p?.lat, 0) / points?.length;
    const lng = points?.reduce((sum, p) => sum + p?.lng, 0) / points?.length;
    return { lat, lng };
  };

  const startDrawing = (mode) => {
    setDrawingMode(mode);
    setIsDrawing(true);
    setCurrentPolygon([]);
  };

  const cancelDrawing = () => {
    setCurrentPolygon([]);
    setIsDrawing(false);
    setDrawingMode(null);
  };

  // Update polygon temperatures based on timeline
  useEffect(() => {
    polygons?.forEach(polygon => {
      polygon.temperature = getTemperatureForTime(timelinePosition);
      polygon.status = polygon?.temperature > 35 ? 'warning' : 'normal';
    });
  }, [timelinePosition, polygons]);

  return (
    <div className={`relative h-full bg-muted/20 rounded-lg overflow-hidden ${className}`}>
      {/* Map Controls */}
      <div className="absolute top-4 left-4 z-10 flex flex-col space-y-2">
        <div className="bg-card rounded-lg shadow-elevation-2 p-2">
          <div className="flex flex-col space-y-1">
            <Button
              variant={drawingMode === 'polygon' ? 'default' : 'outline'}
              size="sm"
              onClick={() => startDrawing('polygon')}
              iconName="Pentagon"
              iconSize={16}
              disabled={isDrawing && drawingMode !== 'polygon'}
            >
              Draw Polygon
            </Button>
            <Button
              variant={drawingMode === 'rectangle' ? 'default' : 'outline'}
              size="sm"
              onClick={() => startDrawing('rectangle')}
              iconName="Square"
              iconSize={16}
              disabled={isDrawing && drawingMode !== 'rectangle'}
            >
              Rectangle
            </Button>
            <Button
              variant={drawingMode === 'circle' ? 'default' : 'outline'}
              size="sm"
              onClick={() => startDrawing('circle')}
              iconName="Circle"
              iconSize={16}
              disabled={isDrawing && drawingMode !== 'circle'}
            >
              Circle
            </Button>
          </div>
        </div>

        {isDrawing && (
          <div className="bg-card rounded-lg shadow-elevation-2 p-2">
            <div className="flex flex-col space-y-1">
              <Button
                variant="success"
                size="sm"
                onClick={completePolygon}
                iconName="Check"
                iconSize={16}
                disabled={currentPolygon?.length < 3}
              >
                Complete
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={cancelDrawing}
                iconName="X"
                iconSize={16}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
      {/* Zoom Controls */}
      <div className="absolute top-4 right-4 z-10">
        <div className="bg-card rounded-lg shadow-elevation-2 p-2 flex flex-col space-y-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setZoomLevel(prev => Math.min(prev + 1, 12))}
            iconName="Plus"
            iconSize={16}
          />
          <div className="text-xs text-center font-data py-1">
            {zoomLevel}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setZoomLevel(prev => Math.max(prev - 1, 3))}
            iconName="Minus"
            iconSize={16}
          />
        </div>
      </div>
      {/* Map Area */}
      <div
        ref={mapRef}
        className="w-full h-full cursor-crosshair relative bg-gradient-to-br from-blue-50 to-green-50"
        onClick={handleMapClick}
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e0e7ff' fill-opacity='0.3'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}
      >
        {/* Tamil Nadu Outline */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <svg
              width="400"
              height="300"
              viewBox="0 0 400 300"
              className="opacity-20"
            >
              <path
                d="M50 50 L350 50 L350 80 L320 120 L300 180 L250 220 L200 250 L150 240 L100 200 L80 150 L50 100 Z"
                fill="none"
                stroke="#1890ff"
                strokeWidth="2"
                strokeDasharray="5,5"
              />
              <text x="200" y="150" textAnchor="middle" className="fill-primary text-sm font-medium">
                Tamil Nadu
              </text>
            </svg>
          </div>
        </div>

        {/* Temperature Overlay Grid */}
        <div className="absolute inset-0 pointer-events-none">
          {Array.from({ length: 8 }, (_, i) =>
            Array.from({ length: 10 }, (_, j) => {
              const temp = getTemperatureForTime(timelinePosition) + (Math.random() - 0.5) * 10;
              return (
                <div
                  key={`${i}-${j}`}
                  className="absolute w-8 h-8 rounded-full opacity-30"
                  style={{
                    left: `${j * 10 + 5}%`,
                    top: `${i * 12 + 5}%`,
                    backgroundColor: getTemperatureColor(temp)
                  }}
                />
              );
            })
          )}
        </div>

        {/* Existing Polygons */}
        {polygons?.map((polygon) => (
          <div key={polygon?.id} className="absolute inset-0 pointer-events-none">
            <svg className="w-full h-full">
              <polygon
                points={polygon?.coordinates?.map(p => `${p?.x},${p?.y}`)?.join(' ')}
                fill={getTemperatureColor(polygon?.temperature)}
                fillOpacity="0.3"
                stroke={getTemperatureColor(polygon?.temperature)}
                strokeWidth="2"
                className="pointer-events-auto cursor-pointer hover:fill-opacity-50 transition-all duration-200"
              />
            </svg>
            
            {/* Temperature Label */}
            <div
              className="absolute bg-card rounded px-2 py-1 shadow-elevation-1 text-xs font-data font-bold pointer-events-none"
              style={{
                left: polygon?.centroid?.x || '50%',
                top: polygon?.centroid?.y || '50%',
                transform: 'translate(-50%, -50%)',
                color: getTemperatureColor(polygon?.temperature)
              }}
            >
              {polygon?.temperature?.toFixed(1)}°C
            </div>
          </div>
        ))}

        {/* Current Drawing Polygon */}
        {currentPolygon?.length > 0 && (
          <div className="absolute inset-0 pointer-events-none">
            <svg className="w-full h-full">
              {currentPolygon?.length > 2 && (
                <polygon
                  points={currentPolygon?.map(p => `${p?.x},${p?.y}`)?.join(' ')}
                  fill="rgba(24, 144, 255, 0.2)"
                  stroke="#1890ff"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                />
              )}
              
              {currentPolygon?.map((point, index) => (
                <circle
                  key={index}
                  cx={point?.x}
                  cy={point?.y}
                  r="4"
                  fill="#1890ff"
                  stroke="white"
                  strokeWidth="2"
                />
              ))}
              
              {currentPolygon?.length > 1 && (
                <polyline
                  points={currentPolygon?.map(p => `${p?.x},${p?.y}`)?.join(' ')}
                  fill="none"
                  stroke="#1890ff"
                  strokeWidth="2"
                  strokeDasharray="5,5"
                />
              )}
            </svg>
          </div>
        )}

        {/* Drawing Instructions */}
        {isDrawing && (
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-card rounded-lg shadow-elevation-2 px-4 py-2">
            <div className="flex items-center space-x-2 text-sm">
              <Icon name="Info" size={16} className="text-primary" />
              <span>
                {currentPolygon?.length === 0 
                  ? 'Click to start drawing polygon'
                  : `${currentPolygon?.length} points added. Need ${Math.max(0, 3 - currentPolygon?.length)} more to complete.`
                }
              </span>
            </div>
          </div>
        )}
      </div>
      {/* Map Legend */}
      <div className="absolute bottom-4 right-4 bg-card rounded-lg shadow-elevation-2 p-3">
        <h4 className="text-sm font-heading-semibold mb-2">Temperature Scale</h4>
        <div className="space-y-1 text-xs">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: '#1890ff' }}></div>
            <span>Cold (&lt; 20°C)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: '#faad14' }}></div>
            <span>Moderate (20-35°C)</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded" style={{ backgroundColor: '#ff4d4f' }}></div>
            <span>Hot (&gt; 35°C)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MapContainer;
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';

const PolygonManager = ({
  polygons = [],
  onPolygonCreate = () => {},
  onPolygonUpdate = () => {},
  onPolygonDelete = () => {},
  selectedPolygon = null,
  onPolygonSelect = () => {},
  temperatureThresholds = { cold: 20, hot: 35 },
  timelinePosition = 0,
  className = ''
}) => {
  const [isDrawing, setIsDrawing] = useState(false);
  const [editingPolygon, setEditingPolygon] = useState(null);
  const [polygonData, setPolygonData] = useState({});
  const [apiCache, setApiCache] = useState(new Map());
  const mapRef = useRef(null);

  // Mock weather data for demonstration
  const generateWeatherData = (polygonId, hour = timelinePosition) => {
    const cacheKey = `${polygonId}-${hour}`;
    
    if (apiCache?.has(cacheKey)) {
      return apiCache?.get(cacheKey);
    }

    const baseTemp = 25 + Math.sin((hour - 6) * Math.PI / 12) * 10;
    const variance = Math.random() * 6 - 3;
    
    const data = {
      temperature: Math.round((baseTemp + variance) * 10) / 10,
      humidity: Math.round((60 + Math.sin(hour * Math.PI / 12) * 20 + Math.random() * 10)),
      precipitation: Math.max(0, Math.round((Math.sin((hour - 12) * Math.PI / 8) * 2 + Math.random() * 3) * 10) / 10),
      windSpeed: Math.round((8 + Math.sin(hour * Math.PI / 6) * 4 + Math.random() * 2) * 10) / 10,
      pressure: Math.round((1013 + Math.sin(hour * Math.PI / 12) * 5 + Math.random() * 2) * 10) / 10,
      timestamp: new Date(Date.now() + hour * 60 * 60 * 1000)
    };

    // Cache the data for 5 minutes
    setApiCache(prev => new Map(prev.set(cacheKey, data)));
    
    return data;
  };

  const getPolygonColor = (temperature) => {
    if (temperature < temperatureThresholds?.cold) return '#3b82f6'; // Blue
    if (temperature > temperatureThresholds?.hot) return '#ef4444'; // Red
    return '#f59e0b'; // Yellow
  };

  const getPolygonStatus = (temperature) => {
    if (temperature < temperatureThresholds?.cold) return 'cold';
    if (temperature > temperatureThresholds?.hot) return 'hot';
    return 'normal';
  };

  // Update all polygons when timeline changes
  useEffect(() => {
    const updatePolygonsData = () => {
      const updatedPolygons = polygons?.map(polygon => {
        const weatherData = generateWeatherData(polygon?.id, timelinePosition);
        return {
          ...polygon,
          ...weatherData,
          color: getPolygonColor(weatherData?.temperature),
          status: getPolygonStatus(weatherData?.temperature),
          lastUpdated: new Date()
        };
      });

      // Notify parent component of updates
      updatedPolygons?.forEach(polygon => {
        onPolygonUpdate?.(polygon?.id, polygon);
      });
    };

    if (polygons?.length > 0) {
      updatePolygonsData();
    }
  }, [timelinePosition, temperatureThresholds, polygons?.length]);

  const handleCreatePolygon = (coordinates) => {
    const newPolygon = {
      id: `polygon_${Date.now()}`,
      name: `Region ${polygons?.length + 1}`,
      coordinates: coordinates,
      area: calculateArea(coordinates),
      createdAt: new Date(),
      isEditable: true,
      ...generateWeatherData(`polygon_${Date.now()}`, timelinePosition)
    };

    newPolygon.color = getPolygonColor(newPolygon?.temperature);
    newPolygon.status = getPolygonStatus(newPolygon?.temperature);

    onPolygonCreate?.(newPolygon);
    setIsDrawing(false);
  };

  const calculateArea = (coordinates) => {
    // Simple polygon area calculation (for demo purposes)
    if (!coordinates || coordinates?.length < 3) return 0;
    
    let area = 0;
    for (let i = 0; i < coordinates?.length; i++) {
      const j = (i + 1) % coordinates?.length;
      area += coordinates?.[i]?.lat * coordinates?.[j]?.lng;
      area -= coordinates?.[j]?.lat * coordinates?.[i]?.lng;
    }
    return Math.abs(area / 2) * 111000; // Rough conversion to square meters
  };

  const handleRenamePolygon = (polygonId, newName) => {
    const updatedPolygon = polygons?.find(p => p?.id === polygonId);
    if (updatedPolygon) {
      onPolygonUpdate?.(polygonId, { ...updatedPolygon, name: newName });
    }
    setEditingPolygon(null);
  };

  const handleDeletePolygon = (polygonId) => {
    // Clear cache for deleted polygon
    const keysToDelete = Array.from(apiCache?.keys())?.filter(key => key?.startsWith(polygonId));
    keysToDelete?.forEach(key => {
      setApiCache(prev => {
        const newCache = new Map(prev);
        newCache?.delete(key);
        return newCache;
      });
    });

    onPolygonDelete?.(polygonId);
  };

  // State persistence
  useEffect(() => {
    const savedState = localStorage.getItem('weather-dashboard-polygons');
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        // Restore polygons if no current polygons exist
        if (polygons?.length === 0 && parsedState?.length > 0) {
          parsedState?.forEach(polygon => onPolygonCreate?.(polygon));
        }
      } catch (error) {
        console.error('Error loading saved polygons:', error);
      }
    }
  }, []);

  useEffect(() => {
    if (polygons?.length > 0) {
      localStorage.setItem('weather-dashboard-polygons', JSON.stringify(polygons));
    }
  }, [polygons]);

  const mockPolygons = polygons?.length > 0 ? polygons : [
    {
      id: 'region_1',
      name: 'Chennai Metropolitan',
      coordinates: [
        { lat: 13.0827, lng: 80.2707 },
        { lat: 13.1827, lng: 80.3707 },
        { lat: 13.0827, lng: 80.3707 }
      ],
      area: 1189500,
      ...generateWeatherData('region_1', timelinePosition)
    },
    {
      id: 'region_2',
      name: 'Coimbatore District',
      coordinates: [
        { lat: 11.0168, lng: 76.9558 },
        { lat: 11.1168, lng: 77.0558 },
        { lat: 11.0168, lng: 77.0558 }
      ],
      area: 2567800,
      ...generateWeatherData('region_2', timelinePosition)
    },
    {
      id: 'region_3',
      name: 'Madurai Region',
      coordinates: [
        { lat: 9.9252, lng: 78.1198 },
        { lat: 10.0252, lng: 78.2198 },
        { lat: 9.9252, lng: 78.2198 }
      ],
      area: 1845300,
      ...generateWeatherData('region_3', timelinePosition)
    }
  ]?.map(polygon => ({
    ...polygon,
    color: getPolygonColor(polygon?.temperature || 25),
    status: getPolygonStatus(polygon?.temperature || 25),
    lastUpdated: new Date(),
    createdAt: new Date(Date.now() - Math.random() * 3600000)
  }));

  const sortedPolygons = [...mockPolygons]?.sort((a, b) => b?.temperature - a?.temperature);

  return (
    <div className={`bg-card rounded-lg border border-border shadow-sm ${className}`}>
      {/* Header */}
      <div className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-heading-semibold text-foreground">
            Polygon Manager
          </h3>
          <div className="flex items-center space-x-2">
            <Button
              variant={isDrawing ? 'default' : 'outline'}
              size="sm"
              onClick={() => setIsDrawing(!isDrawing)}
              iconName="Pentagon"
              iconSize={14}
            >
              {isDrawing ? 'Cancel Drawing' : 'Draw Polygon'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => localStorage.removeItem('weather-dashboard-polygons')}
              iconName="RotateCcw"
              iconSize={14}
            >
              Reset
            </Button>
          </div>
        </div>

        {/* Drawing Instructions */}
        <AnimatePresence>
          {isDrawing && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-3 bg-primary/10 rounded-lg border border-primary/20 text-sm"
            >
              <div className="flex items-center space-x-2 text-primary">
                <Icon name="Info" size={16} />
                <span className="font-medium">Drawing Mode Active</span>
              </div>
              <p className="text-muted-foreground mt-1">
                Click on the map to create polygon points. Double-click to finish the polygon.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Color Legend */}
        <div className="mt-3">
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-blue-500"></div>
              <span>Cold (&lt; {temperatureThresholds?.cold}°C)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-yellow-500"></div>
              <span>Normal ({temperatureThresholds?.cold}-{temperatureThresholds?.hot}°C)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-4 h-4 rounded bg-red-500"></div>
              <span>Hot (&gt; {temperatureThresholds?.hot}°C)</span>
            </div>
          </div>
        </div>
      </div>
      {/* Polygon List */}
      <div className="flex-1 overflow-y-auto max-h-96">
        <AnimatePresence>
          {sortedPolygons?.map((polygon, index) => (
            <motion.div
              key={polygon?.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              className={`p-4 border-b border-border hover:bg-muted/20 transition-colors cursor-pointer ${
                selectedPolygon === polygon?.id ? 'bg-primary/5 border-l-4 border-l-primary' : ''
              }`}
              onClick={() => onPolygonSelect?.(polygon?.id)}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  {/* Polygon Name */}
                  <div className="flex items-center space-x-2 mb-2">
                    <div
                      className="w-4 h-4 rounded border-2 border-white shadow-sm"
                      style={{ backgroundColor: polygon?.color }}
                    ></div>
                    {editingPolygon === polygon?.id ? (
                      <div className="flex items-center space-x-2 flex-1">
                        <Input
                          value={polygonData?.[polygon?.id] || polygon?.name}
                          onChange={(e) => setPolygonData(prev => ({
                            ...prev,
                            [polygon?.id]: e?.target?.value
                          }))}
                          size="sm"
                          className="flex-1"
                          onKeyPress={(e) => {
                            if (e?.key === 'Enter') {
                              handleRenamePolygon(polygon?.id, polygonData?.[polygon?.id] || polygon?.name);
                            }
                          }}
                          autoFocus
                        />
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => handleRenamePolygon(polygon?.id, polygonData?.[polygon?.id] || polygon?.name)}
                          iconName="Check"
                          iconSize={12}
                        />
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setEditingPolygon(null)}
                          iconName="X"
                          iconSize={12}
                        />
                      </div>
                    ) : (
                      <h4 
                        className="font-heading-semibold text-sm text-foreground hover:text-primary cursor-pointer"
                        onClick={(e) => {
                          e?.stopPropagation();
                          setEditingPolygon(polygon?.id);
                          setPolygonData(prev => ({ ...prev, [polygon?.id]: polygon?.name }));
                        }}
                      >
                        {polygon?.name}
                        <Icon name="Edit2" size={10} className="ml-1 opacity-0 group-hover:opacity-100 inline" />
                      </h4>
                    )}
                  </div>

                  {/* Temperature and Status */}
                  <div className="grid grid-cols-2 gap-2 text-sm mb-2">
                    <div className="flex items-center space-x-1">
                      <Icon name="Thermometer" size={12} className="text-muted-foreground" />
                      <span className="font-data font-bold text-foreground">
                        {polygon?.temperature?.toFixed(1)}°C
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Icon name="Droplets" size={12} className="text-muted-foreground" />
                      <span className="text-muted-foreground">
                        {polygon?.humidity}%
                      </span>
                    </div>
                  </div>

                  {/* Additional Info */}
                  <div className="text-xs text-muted-foreground mb-2">
                    <div>Area: {(polygon?.area / 1000000)?.toFixed(1)} km²</div>
                    <div>Points: {polygon?.coordinates?.length}</div>
                    <div>Updated: {polygon?.lastUpdated?.toLocaleTimeString('en-IN', { hour12: false })}</div>
                  </div>

                  {/* Tooltip/Legend */}
                  <div className="text-xs">
                    <span className={`px-2 py-1 rounded-full text-white ${
                      polygon?.status === 'hot' ? 'bg-red-500' :
                      polygon?.status === 'cold' ? 'bg-blue-500' : 'bg-yellow-500'
                    }`}>
                      {polygon?.status?.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col space-y-1 ml-2">
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={(e) => {
                      e?.stopPropagation();
                      onPolygonSelect?.(polygon?.id);
                    }}
                    iconName="Eye"
                    iconSize={12}
                    className="opacity-60 hover:opacity-100"
                  />
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={(e) => {
                      e?.stopPropagation();
                      setEditingPolygon(polygon?.id);
                      setPolygonData(prev => ({ ...prev, [polygon?.id]: polygon?.name }));
                    }}
                    iconName="Edit2"
                    iconSize={12}
                    className="opacity-60 hover:opacity-100"
                  />
                  <Button
                    variant="ghost"
                    size="xs"
                    onClick={(e) => {
                      e?.stopPropagation();
                      handleDeletePolygon(polygon?.id);
                    }}
                    iconName="Trash2"
                    iconSize={12}
                    className="opacity-60 hover:opacity-100 hover:text-error"
                  />
                </div>
              </div>

              {/* Expanded Details */}
              {selectedPolygon === polygon?.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 pt-3 border-t border-border"
                >
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-muted-foreground block">Wind Speed:</span>
                      <span className="font-data text-foreground">{polygon?.windSpeed} km/h</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Precipitation:</span>
                      <span className="font-data text-foreground">{polygon?.precipitation} mm</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Pressure:</span>
                      <span className="font-data text-foreground">{polygon?.pressure} hPa</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block">Created:</span>
                      <span className="font-data text-foreground">
                        {polygon?.createdAt?.toLocaleDateString('en-IN')}
                      </span>
                    </div>
                  </div>

                  <div className="flex space-x-2 mt-3">
                    <Button variant="outline" size="xs" iconName="Download" iconSize={12}>
                      Export
                    </Button>
                    <Button variant="outline" size="xs" iconName="Share" iconSize={12}>
                      Share
                    </Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Empty State */}
        {sortedPolygons?.length === 0 && (
          <div className="p-8 text-center">
            <Icon name="Pentagon" size={48} className="text-muted-foreground mx-auto mb-4" />
            <h4 className="text-lg font-heading-semibold text-foreground mb-2">
              No Polygons Created
            </h4>
            <p className="text-sm text-muted-foreground mb-4">
              Start by drawing polygons on the map to analyze weather data for specific regions.
            </p>
            <Button
              variant="outline"
              onClick={() => setIsDrawing(true)}
              iconName="Plus"
              iconPosition="left"
            >
              Create First Polygon
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PolygonManager;
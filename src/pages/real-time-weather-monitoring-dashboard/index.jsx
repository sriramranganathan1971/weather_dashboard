import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';

// Import components
import TimelineControls from './components/TimelineControls';
import PolygonDataCards from './components/PolygonDataCards';
import AlertNotifications from './components/AlertNotifications';

const RealTimeWeatherMonitoringDashboard = () => {
  // Timeline state
  const [timelineState, setTimelineState] = useState({
    position: 12, // Current hour (12 PM)
    isPlaying: false,
    refreshInterval: 30 // minutes
  });

  // Enhanced polygon management with new features
  const [polygons, setPolygons] = useState([]);
  const [selectedPolygon, setSelectedPolygon] = useState(null);
  const [polygonCache, setPolygonCache] = useState(new Map());

  // UI state
  const [connectionStatus, setConnectionStatus] = useState('connected');
  const [animationSpeed, setAnimationSpeed] = useState(1);
  const [datasetSources, setDatasetSources] = useState(['openmeteo', 'weatherapi']);

  // Configuration state
  const [dataSource, setDataSource] = useState('openmeteo');
  const [temperatureThresholds, setTemperatureThresholds] = useState({
    cold: 20,
    hot: 35
  });

  // Alerts state
  const [alerts, setAlerts] = useState([]);

  // Auto-play timeline with enhanced animation
  useEffect(() => {
    let interval;
    if (timelineState?.isPlaying) {
      interval = setInterval(() => {
        setTimelineState(prev => ({
          ...prev,
          position: prev?.position >= 23 ? 0 : prev?.position + 1
        }));
      }, 2000 / animationSpeed); // Adjustable animation speed
    }
    return () => clearInterval(interval);
  }, [timelineState?.isPlaying, animationSpeed]);

  // Enhanced data refresh with API caching optimization
  useEffect(() => {
    const refreshInterval = setInterval(() => {
      // Simulate data refresh with caching
      setConnectionStatus('connected');
      
      // Update polygon data with cached values
      if (polygons?.length > 0) {
        const updatedPolygons = polygons?.map(polygon => {
          const cacheKey = `${polygon?.id}-${timelineState?.position}`;
          
          if (polygonCache?.has(cacheKey)) {
            return { ...polygon, ...polygonCache?.get(cacheKey), lastUpdated: new Date() };
          }

          // Generate new data and cache it
          const newData = generateWeatherData(polygon, timelineState?.position);
          setPolygonCache(prev => new Map(prev.set(cacheKey, newData)));
          
          return { ...polygon, ...newData, lastUpdated: new Date() };
        });
        
        setPolygons(updatedPolygons);

        // Add system alert for successful refresh
        const newAlert = {
          id: `refresh_${Date.now()}`,
          type: 'system',
          severity: 'info',
          title: 'Data Refresh Complete',
          message: `Successfully updated weather data for ${polygons?.length} regions at ${String(timelineState?.position)?.padStart(2, '0')}:00`,
          timestamp: new Date(),
          isRead: false
        };
        setAlerts(prev => [newAlert, ...prev?.slice(0, 4)]);
      }
    }, timelineState?.refreshInterval * 60 * 1000);

    return () => clearInterval(refreshInterval);
  }, [timelineState?.refreshInterval, polygons?.length, timelineState?.position, polygonCache]);

  // Enhanced weather data generation with multiple datasets
  const generateWeatherData = (polygon, hour) => {
    const baseTemp = 25 + Math.sin((hour - 6) * Math.PI / 12) * 10;
    const variance = Math.random() * 6 - 3;
    
    // Simulate different data sources
    const sourceMultiplier = datasetSources?.includes('weatherapi') ? 1.1 : 1;
    
    return {
      temperature: Math.round((baseTemp + variance) * sourceMultiplier * 10) / 10,
      humidity: Math.round((60 + Math.sin(hour * Math.PI / 12) * 20 + Math.random() * 10)),
      precipitation: Math.max(0, Math.round((Math.sin((hour - 12) * Math.PI / 8) * 2 + Math.random() * 3) * 10) / 10),
      windSpeed: Math.round((8 + Math.sin(hour * Math.PI / 6) * 4 + Math.random() * 2) * 10) / 10,
      pressure: Math.round((1013 + Math.sin(hour * Math.PI / 12) * 5 + Math.random() * 2) * 10) / 10,
      color: getTemperatureColor(baseTemp + variance),
      status: getTemperatureStatus(baseTemp + variance)
    };
  };

  const getTemperatureColor = (temp) => {
    if (temp < temperatureThresholds?.cold) return '#3b82f6';
    if (temp > temperatureThresholds?.hot) return '#ef4444';
    return '#f59e0b';
  };

  const getTemperatureStatus = (temp) => {
    if (temp < temperatureThresholds?.cold) return 'cold';
    if (temp > temperatureThresholds?.hot) return 'warning';
    return 'normal';
  };

  // Data source options with multiple datasets
  const dataSourceOptions = [
    { value: 'openmeteo', label: 'Open-Meteo API' },
    { value: 'weatherapi', label: 'WeatherAPI' },
    { value: 'openweather', label: 'OpenWeatherMap' },
    { value: 'multiple', label: 'Multiple Sources (Aggregated)' }
  ];

  // Enhanced polygon creation with automatic color coding
  const handlePolygonCreate = (polygonData) => {
    const weatherData = generateWeatherData(polygonData, timelineState?.position);
    
    const newPolygon = {
      ...polygonData,
      id: `polygon_${Date.now()}`,
      createdAt: new Date(),
      lastUpdated: new Date(),
      isEditable: true,
      ...weatherData
    };
    
    setPolygons(prev => [...prev, newPolygon]);
    
    // Check temperature thresholds and create alerts
    if (weatherData?.temperature > temperatureThresholds?.hot) {
      const alert = {
        id: `temp_alert_${Date.now()}`,
        type: 'temperature',
        severity: 'warning',
        title: 'High Temperature Alert',
        message: `${polygonData?.name || `Region ${polygons?.length + 1}`} temperature exceeded ${temperatureThresholds?.hot}°C threshold`,
        region: polygonData?.name,
        currentValue: weatherData?.temperature,
        threshold: temperatureThresholds?.hot,
        timestamp: new Date(),
        isRead: false
      };
      setAlerts(prev => [alert, ...prev?.slice(0, 4)]);
    }
  };

  // Enhanced polygon update with caching
  const handlePolygonUpdate = (polygonId, updatedData) => {
    setPolygons(prev => prev?.map(p => 
      p?.id === polygonId ? { ...p, ...updatedData, lastUpdated: new Date() } : p
    ));

    // Update cache
    const cacheKey = `${polygonId}-${timelineState?.position}`;
    setPolygonCache(prev => new Map(prev.set(cacheKey, updatedData)));
  };

  // Enhanced polygon deletion with cache cleanup
  const handlePolygonDelete = (polygonId) => {
    // Clean up cache entries for deleted polygon
    const keysToDelete = Array.from(polygonCache?.keys())?.filter(key => key?.startsWith(polygonId));
    keysToDelete?.forEach(key => {
      setPolygonCache(prev => {
        const newCache = new Map(prev);
        newCache?.delete(key);
        return newCache;
      });
    });

    setPolygons(prev => prev?.filter(p => p?.id !== polygonId));
    
    if (selectedPolygon === polygonId) {
      setSelectedPolygon(null);
    }
  };

  // Handle timeline changes with dynamic polygon updates
  const handleTimelineChange = (newState) => {
    setTimelineState(prev => ({ ...prev, ...newState }));
    
    // Trigger immediate update when timeline position changes
    if (newState?.position !== undefined && polygons?.length > 0) {
      const updatedPolygons = polygons?.map(polygon => {
        const cacheKey = `${polygon?.id}-${newState?.position}`;
        
        if (polygonCache?.has(cacheKey)) {
          return { ...polygon, ...polygonCache?.get(cacheKey) };
        }

        const weatherData = generateWeatherData(polygon, newState?.position);
        setPolygonCache(prev => new Map(prev.set(cacheKey, weatherData)));
        
        return { ...polygon, ...weatherData };
      });
      
      setPolygons(updatedPolygons);
    }
  };

  // Handle threshold changes with immediate polygon updates
  const handleThresholdChange = (newThresholds) => {
    setTemperatureThresholds(newThresholds);
    
    // Update polygon colors and statuses
    const updatedPolygons = polygons?.map(polygon => ({
      ...polygon,
      color: getTemperatureColor(polygon?.temperature),
      status: getTemperatureStatus(polygon?.temperature)
    }));
    
    setPolygons(updatedPolygons);
  };

  // Handle alert dismissal
  const handleAlertDismiss = (alertId) => {
    setAlerts(prev => prev?.filter(alert => alert.id !== alertId));
  };

  const handleAlertViewDetails = (region) => {
    const polygon = polygons?.find(p => p?.name === region);
    if (polygon) {
      setSelectedPolygon(polygon?.id);
    }
  };

  // State persistence
  useEffect(() => {
    const savedState = localStorage.getItem('weather-dashboard-state');
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState);
        if (parsedState?.polygons) {
          setPolygons(parsedState?.polygons);
        }
        if (parsedState?.temperatureThresholds) {
          setTemperatureThresholds(parsedState?.temperatureThresholds);
        }
      } catch (error) {
        console.error('Error loading saved state:', error);
      }
    }
  }, []);

  useEffect(() => {
    const stateToSave = {
      polygons,
      temperatureThresholds,
      dataSource,
      timestamp: new Date()?.toISOString()
    };
    localStorage.setItem('weather-dashboard-state', JSON.stringify(stateToSave));
  }, [polygons, temperatureThresholds, dataSource]);

  return (
    <>
      <Helmet>
        <title>Real-Time Weather Monitoring Dashboard - Tamil Nadu Weather Monitor</title>
        <meta name="description" content="Advanced real-time temperature analysis across Tamil Nadu with interactive charts, polygon-based monitoring, and dynamic timeline updates." />
      </Helmet>
      <div className="min-h-screen bg-background">
        {/* Timeline Controls Header */}
        <TimelineControls
          position={timelineState?.position}
          isPlaying={timelineState?.isPlaying}
          onPositionChange={(position) => handleTimelineChange({ position })}
          onPlayToggle={() => handleTimelineChange({ isPlaying: !timelineState?.isPlaying })}
          onRefreshIntervalChange={(refreshInterval) => handleTimelineChange({ refreshInterval })}
          className="fixed top-0 left-0 right-0 z-50"
        />

        {/* Main Dashboard Layout - Enhanced Grid Layout */}
        <div className="pt-32 min-h-screen">
          <div className="container mx-auto px-4 py-6">
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-full">
              
              {/* Enhanced Configuration Panel - Left Column */}
              <div className="xl:col-span-1">
                <div className="bg-card rounded-lg border border-border shadow-sm h-fit">
                  <div className="p-6 border-b border-border">
                    <h2 className="text-xl font-heading-semibold text-foreground mb-6">
                      Analysis Configuration
                    </h2>

                    {/* Enhanced Data Source Selection */}
                    <div className="space-y-6">
                      <div>
                        <Select
                          label="Primary Data Source"
                          options={dataSourceOptions}
                          value={dataSource}
                          onChange={setDataSource}
                        />
                        <div className="mt-2 text-xs text-muted-foreground">
                          Using {datasetSources?.length} data source(s) for enhanced accuracy
                        </div>
                      </div>

                      {/* Animation Speed Control */}
                      <div>
                        <label className="text-sm font-heading-semibold text-foreground block mb-2">
                          Animation Speed
                        </label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="range"
                            min="0.5"
                            max="4"
                            step="0.5"
                            value={animationSpeed}
                            onChange={(e) => setAnimationSpeed(parseFloat(e?.target?.value))}
                            className="flex-1 h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                          />
                          <span className="text-sm text-muted-foreground min-w-[3rem]">
                            {animationSpeed}x
                          </span>
                        </div>
                      </div>

                      {/* Temperature Thresholds with Live Updates */}
                      <div>
                        <h3 className="text-sm font-heading-semibold text-foreground mb-4">
                          Temperature Thresholds
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            label="Cold (°C)"
                            type="number"
                            value={temperatureThresholds?.cold}
                            onChange={(e) => handleThresholdChange({
                              ...temperatureThresholds,
                              cold: parseFloat(e?.target?.value) || 0
                            })}
                          />
                          <Input
                            label="Hot (°C)"
                            type="number"
                            value={temperatureThresholds?.hot}
                            onChange={(e) => handleThresholdChange({
                              ...temperatureThresholds,
                              hot: parseFloat(e?.target?.value) || 35
                            })}
                          />
                        </div>
                        <div className="mt-2 text-xs text-muted-foreground">
                          Changes apply immediately to all polygons
                        </div>
                      </div>

                      {/* Enhanced Temperature Legend */}
                      <div>
                        <h3 className="text-sm font-heading-semibold text-foreground mb-4">
                          Color Coding Legend
                        </h3>
                        <div className="space-y-3">
                          <div className="flex items-center space-x-3 text-sm">
                            <div className="w-5 h-5 rounded bg-blue-500 animate-pulse"></div>
                            <span className="font-data">Cold: &lt; {temperatureThresholds?.cold}°C</span>
                          </div>
                          <div className="flex items-center space-x-3 text-sm">
                            <div className="w-5 h-5 rounded bg-yellow-500 animate-pulse"></div>
                            <span className="font-data">
                              Normal: {temperatureThresholds?.cold}-{temperatureThresholds?.hot}°C
                            </span>
                          </div>
                          <div className="flex items-center space-x-3 text-sm">
                            <div className="w-5 h-5 rounded bg-red-500 animate-pulse"></div>
                            <span className="font-data">Hot: &gt; {temperatureThresholds?.hot}°C</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Connection Status */}
                  <div className="p-6 border-b border-border">
                    <div className="bg-muted/30 rounded-lg p-4 border border-border">
                      <div className="flex items-center space-x-3 mb-3">
                        <Icon 
                          name={connectionStatus === 'connected' ? 'Wifi' : 'WifiOff'} 
                          size={18} 
                          className={connectionStatus === 'connected' ? 'text-success animate-pulse' : 'text-error'}
                        />
                        <span className="text-base font-medium capitalize">
                          {connectionStatus}
                        </span>
                        {connectionStatus === 'connected' && (
                          <div className="text-xs text-success">
                            • Live Updates Active
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Last updated: {new Date()?.toLocaleTimeString('en-IN', {
                          timeZone: 'Asia/Kolkata',
                          hour12: false
                        })}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Cache efficiency: {Math.min(100, (polygonCache?.size / Math.max(1, polygons?.length * 24)) * 100)?.toFixed(1)}%
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Quick Statistics */}
                  <div className="p-6">
                    <h3 className="text-sm font-heading-semibold text-foreground mb-4">
                      Real-time Statistics
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
                        <div className="text-2xl font-data font-bold text-primary">
                          {polygons?.length}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Active Regions</div>
                      </div>
                      <div className="p-4 rounded-lg bg-warning/10 border border-warning/20">
                        <div className="text-2xl font-data font-bold text-warning">
                          {alerts?.filter(a => a?.severity === 'warning')?.length}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Active Alerts</div>
                      </div>
                      <div className="p-4 rounded-lg bg-success/10 border border-success/20">
                        <div className="text-2xl font-data font-bold text-success">
                          {polygonCache?.size}
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Cached Points</div>
                      </div>
                      <div className="p-4 rounded-lg bg-info/10 border border-info/20">
                        <div className="text-2xl font-data font-bold text-info">
                          {String(timelineState?.position)?.padStart(2, '0')}:00
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">Current Hour</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Weather Analysis Panel - Middle & Right Columns */}
              <div className="xl:col-span-2">
                <div className="bg-card rounded-lg border border-border shadow-sm h-fit">
                  <PolygonDataCards
                    polygons={polygons}
                    onPolygonSelect={setSelectedPolygon}
                    onPolygonDelete={handlePolygonDelete}
                    onPolygonCreate={handlePolygonCreate}
                    onPolygonUpdate={handlePolygonUpdate}
                    selectedPolygon={selectedPolygon}
                    temperatureThresholds={temperatureThresholds}
                    timelinePosition={timelineState?.position}
                    className="min-h-[700px]"
                  />
                </div>
              </div>

            </div>

            {/* Alerts Section - Full Width Below */}
            <div className="mt-6">
              <div className="bg-card rounded-lg border border-border shadow-sm">
                <div className="p-6 border-b border-border">
                  <h2 className="text-xl font-heading-semibold text-foreground">
                    System Alerts & Notifications
                  </h2>
                </div>
                <div className="p-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {alerts?.slice(0, 6)?.map((alert) => (
                      <div
                        key={alert?.id}
                        className={`p-4 rounded-lg border transition-all duration-200 ${
                          alert?.severity === 'error' ? 'border-error bg-error/10' :
                          alert?.severity === 'warning'? 'border-warning bg-warning/10' : 'border-primary bg-primary/10'
                        }`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-heading-semibold text-sm text-foreground">
                            {alert?.title}
                          </h4>
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => handleAlertDismiss(alert?.id)}
                            iconName="X"
                            iconSize={12}
                            className="opacity-60 hover:opacity-100"
                          />
                        </div>
                        <p className="text-sm text-muted-foreground mb-3 leading-relaxed">
                          {alert?.message}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            {new Date(alert?.timestamp)?.toLocaleTimeString('en-IN')}
                          </span>
                          {!alert?.isRead && (
                            <div className="w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                          )}
                        </div>
                      </div>
                    ))}
                    
                    {alerts?.length === 0 && (
                      <div className="col-span-full text-center py-12">
                        <Icon name="Bell" size={48} className="text-muted-foreground mx-auto mb-4" />
                        <h4 className="text-lg font-heading-semibold text-foreground mb-2">
                          No Active Alerts
                        </h4>
                        <p className="text-sm text-muted-foreground">
                          All systems are operating normally with optimized API caching.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Alert Notifications - Fixed Position */}
        <AlertNotifications
          alerts={alerts}
          onDismiss={handleAlertDismiss}
          onViewDetails={handleAlertViewDetails}
          position="top-right"
          className="mt-32"
        />

        {/* Enhanced Status Bar */}
        <div className="fixed bottom-0 left-0 right-0 bg-card border-t border-border px-6 py-3 z-30">
          <div className="container mx-auto">
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${
                    connectionStatus === 'connected' ? 'bg-success animate-pulse' : 'bg-error'
                  }`}></div>
                  <span>API Status: {connectionStatus}</span>
                </div>
                <div>
                  Regions: {polygons?.length} | 
                  Time: {String(timelineState?.position)?.padStart(2, '0')}:00 IST |
                  Speed: {animationSpeed}x
                </div>
              </div>
              
              <div className="flex items-center space-x-6">
                <div>
                  Data Sources: {datasetSources?.length} active
                </div>
                <div>
                  Cache: {polygonCache?.size} entries
                </div>
                <div>
                  Auto-refresh: {timelineState?.refreshInterval}min
                </div>
                <div>
                  © {new Date()?.getFullYear()} Tamil Nadu Weather Monitor
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default RealTimeWeatherMonitoringDashboard;
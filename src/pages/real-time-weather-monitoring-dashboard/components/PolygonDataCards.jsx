import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import WeatherCharts from './WeatherCharts';
import PolygonManager from './PolygonManager';

const PolygonDataCards = ({
  polygons = [],
  onPolygonSelect = () => {},
  onPolygonDelete = () => {},
  onPolygonCreate = () => {},
  onPolygonUpdate = () => {},
  selectedPolygon = null,
  temperatureThresholds = { cold: 20, hot: 35 },
  timelinePosition = 0,
  className = ''
}) => {
  const [activeView, setActiveView] = useState('dashboard'); // 'dashboard', 'polygons', 'charts'
  const [sortBy, setSortBy] = useState('temperature');
  const [viewMode, setViewMode] = useState('cards');

  // Mock data with enhanced features
  const mockPolygons = polygons?.length > 0 ? polygons : [
    {
      id: 'region_1',
      name: 'Chennai Metropolitan',
      temperature: 32.5,
      minTemp: 28.2,
      maxTemp: 35.1,
      avgTemp: 31.8,
      humidity: 72,
      precipitation: 0.5,
      windSpeed: 12.3,
      pressure: 1015.2,
      status: 'normal',
      area: 1189.5,
      coordinates: [
        { lat: 13.0827, lng: 80.2707 },
        { lat: 13.1827, lng: 80.3707 },
        { lat: 13.0827, lng: 80.3707 }
      ],
      color: getTemperatureColor(32.5),
      createdAt: new Date(Date.now() - 3600000),
      lastUpdated: new Date(),
      isEditable: true
    },
    {
      id: 'region_2',
      name: 'Coimbatore District',
      temperature: 29.8,
      minTemp: 25.5,
      maxTemp: 33.2,
      avgTemp: 29.1,
      humidity: 68,
      precipitation: 0.0,
      windSpeed: 8.7,
      pressure: 1013.8,
      status: 'normal',
      area: 2567.8,
      coordinates: [
        { lat: 11.0168, lng: 76.9558 },
        { lat: 11.1168, lng: 77.0558 },
        { lat: 11.0168, lng: 77.0558 }
      ],
      color: getTemperatureColor(29.8),
      createdAt: new Date(Date.now() - 7200000),
      lastUpdated: new Date(),
      isEditable: true
    },
    {
      id: 'region_3',
      name: 'Madurai Region',
      temperature: 38.2,
      minTemp: 34.1,
      maxTemp: 41.5,
      avgTemp: 37.6,
      humidity: 45,
      precipitation: 0.0,
      windSpeed: 15.2,
      pressure: 1011.5,
      status: 'warning',
      area: 1845.3,
      coordinates: [
        { lat: 9.9252, lng: 78.1198 },
        { lat: 10.0252, lng: 78.2198 },
        { lat: 9.9252, lng: 78.2198 }
      ],
      color: getTemperatureColor(38.2),
      createdAt: new Date(Date.now() - 1800000),
      lastUpdated: new Date(),
      isEditable: true
    }
  ];

  function getTemperatureColor(temp) {
    if (temp < temperatureThresholds?.cold) return '#3b82f6';
    if (temp > temperatureThresholds?.hot) return '#ef4444';
    return '#f59e0b';
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'normal':
        return 'text-success';
      case 'warning':
        return 'text-warning';
      case 'critical':
        return 'text-error';
      default:
        return 'text-muted-foreground';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'normal':
        return 'CheckCircle';
      case 'warning':
        return 'AlertTriangle';
      case 'critical':
        return 'AlertCircle';
      default:
        return 'Circle';
    }
  };

  const getTempColor = (temp) => {
    if (temp < temperatureThresholds?.cold) return 'text-blue-600';
    if (temp > temperatureThresholds?.hot) return 'text-red-600';
    return 'text-yellow-600';
  };

  const getTempBgColor = (temp) => {
    if (temp < temperatureThresholds?.cold) return 'bg-blue-50 border-blue-200';
    if (temp > temperatureThresholds?.hot) return 'bg-red-50 border-red-200';
    return 'bg-yellow-50 border-yellow-200';
  };

  const sortedPolygons = [...mockPolygons]?.sort((a, b) => {
    switch (sortBy) {
      case 'temperature':
        return b?.temperature - a?.temperature;
      case 'name':
        return a?.name?.localeCompare(b?.name);
      case 'created':
        return b?.createdAt - a?.createdAt;
      default:
        return 0;
    }
  });

  const formatArea = (area) => {
    return area?.toLocaleString('en-IN', { maximumFractionDigits: 1 });
  };

  const formatTime = (date) => {
    return date?.toLocaleTimeString('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour12: false,
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const views = [
    { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
    { id: 'charts', label: 'Analytics', icon: 'BarChart3' },
    { id: 'polygons', label: 'Polygons', icon: 'Pentagon' }
  ];

  const renderDashboardView = () => (
    <motion.div
      key="dashboard"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      {/* Summary Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-lg bg-primary/10 border border-primary/20"
        >
          <div className="text-2xl font-data font-bold text-primary">
            {mockPolygons?.length}
          </div>
          <div className="text-sm text-muted-foreground">Active Regions</div>
        </motion.div>
        
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-lg bg-red-100 border border-red-200"
        >
          <div className="text-2xl font-data font-bold text-red-600">
            {Math.max(...mockPolygons?.map(p => p?.temperature))?.toFixed(1)}°C
          </div>
          <div className="text-sm text-muted-foreground">Peak Temp</div>
        </motion.div>
        
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-lg bg-blue-100 border border-blue-200"
        >
          <div className="text-2xl font-data font-bold text-blue-600">
            {(mockPolygons?.reduce((sum, p) => sum + p?.temperature, 0) / mockPolygons?.length)?.toFixed(1)}°C
          </div>
          <div className="text-sm text-muted-foreground">Average</div>
        </motion.div>
        
        <motion.div 
          whileHover={{ scale: 1.02 }}
          className="p-4 rounded-lg bg-yellow-100 border border-yellow-200"
        >
          <div className="text-2xl font-data font-bold text-yellow-600">
            {String(timelinePosition)?.padStart(2, '0')}:00
          </div>
          <div className="text-sm text-muted-foreground">Current Time</div>
        </motion.div>
      </div>

      {/* Polygon Cards with Enhanced Features */}
      <div className="space-y-4">
        {/* Sort Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-muted-foreground">Sort by:</span>
            {[
              { value: 'temperature', label: 'Temperature', icon: 'Thermometer' },
              { value: 'name', label: 'Name', icon: 'Type' },
              { value: 'created', label: 'Time', icon: 'Clock' }
            ]?.map(option => (
              <Button
                key={option?.value}
                variant={sortBy === option?.value ? 'default' : 'ghost'}
                size="xs"
                onClick={() => setSortBy(option?.value)}
                iconName={option?.icon}
                iconSize={12}
              >
                {option?.label}
              </Button>
            ))}
          </div>
          
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode(viewMode === 'cards' ? 'list' : 'cards')}
              iconName={viewMode === 'cards' ? 'List' : 'Grid3X3'}
              iconSize={14}
            />
          </div>
        </div>

        {/* Enhanced Polygon Cards */}
        <AnimatePresence mode="wait">
          {sortedPolygons?.map((polygon, index) => (
            <motion.div
              key={polygon?.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              whileHover={{ scale: 1.01, boxShadow: "0 10px 25px rgba(0, 0, 0, 0.1)" }}
              className={`p-5 rounded-lg border transition-all duration-300 cursor-pointer ${
                selectedPolygon === polygon?.id
                  ? 'border-primary bg-primary/5 shadow-elevation-3'
                  : `border-border bg-card hover:border-primary/50 hover:shadow-elevation-2 ${getTempBgColor(polygon?.temperature)}`
              }`}
              onClick={() => onPolygonSelect(polygon?.id)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div
                      className="w-5 h-5 rounded border-2 border-white shadow-sm animate-pulse"
                      style={{ backgroundColor: polygon?.color }}
                    ></div>
                    <h4 className="font-heading-semibold text-base text-foreground">
                      {polygon?.name}
                    </h4>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm">
                    <div className="flex items-center space-x-1">
                      <Icon 
                        name={getStatusIcon(polygon?.status)} 
                        size={12} 
                        className={getStatusColor(polygon?.status)}
                      />
                      <span className={`capitalize ${getStatusColor(polygon?.status)}`}>
                        {polygon?.status}
                      </span>
                    </div>
                    <span className="text-muted-foreground">
                      • {formatArea(polygon?.area)} km²
                    </span>
                    <span className="text-muted-foreground">
                      • {polygon?.coordinates?.length} points
                    </span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <div className={`text-2xl font-data font-bold ${getTempColor(polygon?.temperature)}`}>
                      {polygon?.temperature?.toFixed(1)}°C
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {polygon?.humidity}% humidity
                    </div>
                  </div>
                  
                  <div className="flex flex-col space-y-1">
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={(e) => {
                        e?.stopPropagation();
                        onPolygonDelete(polygon?.id);
                      }}
                      iconName="Trash2"
                      iconSize={12}
                      className="opacity-60 hover:opacity-100 hover:text-error"
                    />
                  </div>
                </div>
              </div>

              {/* Enhanced Temperature Range with Animation */}
              <div className="grid grid-cols-3 gap-3 text-xs mb-4">
                <div className="text-center">
                  <div className="font-data text-blue-600 font-medium">
                    {polygon?.minTemp?.toFixed(1)}°C
                  </div>
                  <div className="text-muted-foreground">Min</div>
                </div>
                <div className="text-center">
                  <div className="font-data text-foreground font-medium">
                    {polygon?.avgTemp?.toFixed(1)}°C
                  </div>
                  <div className="text-muted-foreground">Avg</div>
                </div>
                <div className="text-center">
                  <div className="font-data text-red-600 font-medium">
                    {polygon?.maxTemp?.toFixed(1)}°C
                  </div>
                  <div className="text-muted-foreground">Max</div>
                </div>
              </div>

              {/* Animated Temperature Trend Bar */}
              <div className="relative h-3 bg-muted rounded-full overflow-hidden mb-4">
                <motion.div 
                  className="absolute left-0 top-0 h-full bg-gradient-to-r from-blue-400 via-yellow-400 to-red-400 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ 
                    width: `${((polygon?.temperature - polygon?.minTemp) / (polygon?.maxTemp - polygon?.minTemp)) * 100}%` 
                  }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
              </div>

              {/* Weather Details Grid */}
              <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                <div className="flex items-center space-x-2">
                  <Icon name="Droplets" size={12} className="text-blue-500" />
                  <span>Precipitation: {polygon?.precipitation}mm</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Icon name="Wind" size={12} className="text-gray-500" />
                  <span>Wind: {polygon?.windSpeed} km/h</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Icon name="Gauge" size={12} className="text-purple-500" />
                  <span>Pressure: {polygon?.pressure} hPa</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Icon name="Clock" size={12} className="text-muted-foreground" />
                  <span>Updated: {formatTime(polygon?.lastUpdated)}</span>
                </div>
              </div>

              {/* Expanded Details */}
              <AnimatePresence>
                {selectedPolygon === polygon?.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="pt-4 border-t border-border"
                  >
                    <div className="grid grid-cols-2 gap-3 text-xs mb-4">
                      <div>
                        <span className="text-muted-foreground">Created:</span>
                        <div className="font-data text-foreground">
                          {polygon?.createdAt?.toLocaleDateString('en-IN')} {formatTime(polygon?.createdAt)}
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Coordinates:</span>
                        <div className="font-data text-foreground">
                          {polygon?.coordinates?.[0]?.lat?.toFixed(3)}, {polygon?.coordinates?.[0]?.lng?.toFixed(3)}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="xs" iconName="TrendingUp" iconSize={12}>
                        View Trends
                      </Button>
                      <Button variant="outline" size="xs" iconName="Download" iconSize={12}>
                        Export Data
                      </Button>
                      <Button variant="outline" size="xs" iconName="Share" iconSize={12}>
                        Share
                      </Button>
                      <Button variant="outline" size="xs" iconName="Edit2" iconSize={12}>
                        Edit Polygon
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );

  const renderChartsView = () => (
    <motion.div
      key="charts"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <WeatherCharts
        polygons={mockPolygons}
        timelinePosition={timelinePosition}
        temperatureThresholds={temperatureThresholds}
        className="h-full"
      />
    </motion.div>
  );

  const renderPolygonsView = () => (
    <motion.div
      key="polygons"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      <PolygonManager
        polygons={mockPolygons}
        onPolygonCreate={onPolygonCreate}
        onPolygonUpdate={onPolygonUpdate}
        onPolygonDelete={onPolygonDelete}
        onPolygonSelect={onPolygonSelect}
        selectedPolygon={selectedPolygon}
        temperatureThresholds={temperatureThresholds}
        timelinePosition={timelinePosition}
        className="h-full"
      />
    </motion.div>
  );

  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Enhanced Header with View Switcher */}
      <div className="p-6 border-b border-border bg-muted/30">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-heading-semibold text-foreground">
            Weather Monitoring Dashboard
          </h3>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
            <span className="text-xs text-muted-foreground">Real-time Updates</span>
          </div>
        </div>

        {/* View Switcher */}
        <div className="flex space-x-1 bg-muted/50 p-1 rounded-lg">
          {views?.map(view => (
            <motion.button
              key={view?.id}
              onClick={() => setActiveView(view?.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeView === view?.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Icon name={view?.icon} size={16} />
              <span>{view?.label}</span>
            </motion.button>
          ))}
        </div>
      </div>
      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        <div className="p-6 h-full">
          <AnimatePresence mode="wait">
            {activeView === 'dashboard' && renderDashboardView()}
            {activeView === 'charts' && renderChartsView()}
            {activeView === 'polygons' && renderPolygonsView()}
          </AnimatePresence>
        </div>
      </div>
      {/* Enhanced Empty State */}
      {mockPolygons?.length === 0 && activeView === 'dashboard' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-1 flex items-center justify-center p-8"
        >
          <div className="text-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            >
              <Icon name="MapPin" size={64} className="text-muted-foreground mx-auto mb-4" />
            </motion.div>
            <h4 className="text-xl font-heading-semibold text-foreground mb-3">
              No Weather Regions
            </h4>
            <p className="text-muted-foreground mb-6 max-w-md">
              Create polygons on the map to start monitoring weather patterns across different regions of Tamil Nadu.
            </p>
            <div className="space-y-2">
              <Button 
                variant="default" 
                onClick={() => setActiveView('polygons')}
                iconName="Pentagon" 
                iconPosition="left"
                className="w-full sm:w-auto"
              >
                Create First Region
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setActiveView('charts')}
                iconName="BarChart3" 
                iconPosition="left"
                className="w-full sm:w-auto ml-0 sm:ml-2"
              >
                View Sample Charts
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default PolygonDataCards;
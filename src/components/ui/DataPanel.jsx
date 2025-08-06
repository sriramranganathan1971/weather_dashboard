import React, { useState } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const DataPanel = ({ 
  polygons = [], 
  temperatureData = {},
  isOpen = true,
  onToggle = () => {},
  className = ''
}) => {
  const [selectedPolygon, setSelectedPolygon] = useState(null);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' or 'table'

  const mockPolygons = polygons?.length > 0 ? polygons : [
    {
      id: 'chennai',
      name: 'Chennai District',
      currentTemp: 32.5,
      minTemp: 28.2,
      maxTemp: 35.1,
      avgTemp: 31.8,
      status: 'normal',
      lastUpdated: new Date(),
      coordinates: { lat: 13.0827, lng: 80.2707 }
    },
    {
      id: 'coimbatore',
      name: 'Coimbatore Region',
      currentTemp: 29.8,
      minTemp: 25.5,
      maxTemp: 33.2,
      avgTemp: 29.1,
      status: 'normal',
      lastUpdated: new Date(),
      coordinates: { lat: 11.0168, lng: 76.9558 }
    },
    {
      id: 'madurai',
      name: 'Madurai Area',
      currentTemp: 38.2,
      minTemp: 34.1,
      maxTemp: 41.5,
      avgTemp: 37.6,
      status: 'warning',
      lastUpdated: new Date(),
      coordinates: { lat: 9.9252, lng: 78.1198 }
    }
  ];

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
    if (temp < 20) return 'text-temperature-cold';
    if (temp > 35) return 'text-temperature-hot';
    return 'text-temperature-moderate';
  };

  if (!isOpen) {
    return (
      <div className={`fixed right-0 top-16 z-100 ${className}`}>
        <Button
          variant="outline"
          size="sm"
          onClick={onToggle}
          iconName="ChevronLeft"
          iconSize={16}
          className="m-4 bg-card shadow-elevation-2"
        >
          Data
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed right-0 top-16 bottom-0 w-88 bg-card border-l border-border shadow-elevation-2 z-100 ${className}`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-heading-semibold text-foreground">
            Temperature Data
          </h2>
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
              iconName={viewMode === 'cards' ? 'List' : 'Grid3X3'}
              iconSize={16}
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={onToggle}
              iconName="ChevronRight"
              iconSize={16}
            />
          </div>
        </div>

        {/* Summary Stats */}
        <div className="p-4 border-b border-border bg-muted/30">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-lg font-data font-bold text-temperature-moderate">
                {mockPolygons?.length}
              </div>
              <div className="text-xs text-muted-foreground">Regions</div>
            </div>
            <div>
              <div className="text-lg font-data font-bold text-temperature-hot">
                {Math.max(...mockPolygons?.map(p => p?.currentTemp))?.toFixed(1)}°C
              </div>
              <div className="text-xs text-muted-foreground">Max Temp</div>
            </div>
            <div>
              <div className="text-lg font-data font-bold text-temperature-cold">
                {Math.min(...mockPolygons?.map(p => p?.currentTemp))?.toFixed(1)}°C
              </div>
              <div className="text-xs text-muted-foreground">Min Temp</div>
            </div>
          </div>
        </div>

        {/* Data Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {viewMode === 'cards' ? (
            <div className="space-y-3">
              {mockPolygons?.map((polygon) => (
                <div
                  key={polygon?.id}
                  className={`p-4 rounded-lg border transition-all duration-200 cursor-pointer hover:shadow-elevation-2 ${
                    selectedPolygon === polygon?.id
                      ? 'border-primary bg-primary/5' :'border-border bg-card hover:border-primary/50'
                  }`}
                  onClick={() => setSelectedPolygon(selectedPolygon === polygon?.id ? null : polygon?.id)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="font-heading-semibold text-sm text-foreground">
                        {polygon?.name}
                      </h3>
                      <div className="flex items-center space-x-2 mt-1">
                        <Icon 
                          name={getStatusIcon(polygon?.status)} 
                          size={12} 
                          className={getStatusColor(polygon?.status)}
                        />
                        <span className={`text-xs capitalize ${getStatusColor(polygon?.status)}`}>
                          {polygon?.status}
                        </span>
                      </div>
                    </div>
                    <div className={`text-xl font-data font-bold ${getTempColor(polygon?.currentTemp)}`}>
                      {polygon?.currentTemp?.toFixed(1)}°C
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <div className="font-data text-temperature-cold">
                        {polygon?.minTemp?.toFixed(1)}°C
                      </div>
                      <div className="text-muted-foreground">Min</div>
                    </div>
                    <div className="text-center">
                      <div className="font-data text-foreground">
                        {polygon?.avgTemp?.toFixed(1)}°C
                      </div>
                      <div className="text-muted-foreground">Avg</div>
                    </div>
                    <div className="text-center">
                      <div className="font-data text-temperature-hot">
                        {polygon?.maxTemp?.toFixed(1)}°C
                      </div>
                      <div className="text-muted-foreground">Max</div>
                    </div>
                  </div>

                  {selectedPolygon === polygon?.id && (
                    <div className="mt-3 pt-3 border-t border-border animate-fade-in">
                      <div className="space-y-2 text-xs">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Coordinates:</span>
                          <span className="font-data">
                            {polygon?.coordinates?.lat?.toFixed(4)}, {polygon?.coordinates?.lng?.toFixed(4)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Last Updated:</span>
                          <span className="font-data">
                            {polygon?.lastUpdated?.toLocaleTimeString('en-IN', { 
                              hour12: false,
                              timeZone: 'Asia/Kolkata'
                            })}
                          </span>
                        </div>
                        <div className="flex space-x-2 mt-2">
                          <Button variant="outline" size="xs" iconName="MapPin" iconSize={12}>
                            Locate
                          </Button>
                          <Button variant="outline" size="xs" iconName="TrendingUp" iconSize={12}>
                            Trends
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-2 text-xs font-heading-semibold text-muted-foreground border-b border-border pb-2">
                <div>Region</div>
                <div className="text-center">Current</div>
                <div className="text-center">Min/Max</div>
                <div className="text-center">Status</div>
              </div>
              {mockPolygons?.map((polygon) => (
                <div
                  key={polygon?.id}
                  className="grid grid-cols-4 gap-2 text-xs py-2 border-b border-border/50 hover:bg-muted/30 transition-colors duration-200"
                >
                  <div className="font-medium text-foreground truncate">
                    {polygon?.name}
                  </div>
                  <div className={`text-center font-data font-bold ${getTempColor(polygon?.currentTemp)}`}>
                    {polygon?.currentTemp?.toFixed(1)}°C
                  </div>
                  <div className="text-center font-data">
                    {polygon?.minTemp?.toFixed(1)}° / {polygon?.maxTemp?.toFixed(1)}°
                  </div>
                  <div className="text-center">
                    <Icon 
                      name={getStatusIcon(polygon?.status)} 
                      size={12} 
                      className={getStatusColor(polygon?.status)}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-muted/30">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Auto-refresh: ON</span>
            <div className="flex items-center space-x-1">
              <Icon name="Clock" size={12} />
              <span>Updated 30s ago</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataPanel;
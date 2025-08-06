import React, { useState } from 'react';
import Icon from '../AppIcon';
import Button from './Button';
import Input from './Input';
import Select from './Select';

const ToolSidebar = ({ 
  isOpen = true, 
  onToggle = () => {},
  polygonTools = {},
  onPolygonCreate = () => {},
  onThresholdChange = () => {},
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState('polygon');
  const [polygonName, setPolygonName] = useState('');
  const [tempThreshold, setTempThreshold] = useState({ min: 20, max: 35 });
  const [dataSource, setDataSource] = useState('openmeteo');

  const dataSourceOptions = [
    { value: 'openmeteo', label: 'Open-Meteo API' },
    { value: 'weatherapi', label: 'WeatherAPI' },
    { value: 'openweather', label: 'OpenWeatherMap' }
  ];

  const tabs = [
    { id: 'polygon', label: 'Polygons', icon: 'MapPin' },
    { id: 'settings', label: 'Settings', icon: 'Settings' },
    { id: 'layers', label: 'Layers', icon: 'Layers' }
  ];

  const handleCreatePolygon = () => {
    if (polygonName?.trim()) {
      onPolygonCreate({
        name: polygonName,
        threshold: tempThreshold,
        dataSource
      });
      setPolygonName('');
    }
  };

  const handleThresholdChange = (type, value) => {
    const newThreshold = { ...tempThreshold, [type]: parseFloat(value) };
    setTempThreshold(newThreshold);
    onThresholdChange(newThreshold);
  };

  if (!isOpen) {
    return (
      <div className={`fixed left-0 top-16 z-100 ${className}`}>
        <Button
          variant="outline"
          size="sm"
          onClick={onToggle}
          iconName="ChevronRight"
          iconSize={16}
          className="m-4 bg-card shadow-elevation-2"
        >
          Tools
        </Button>
      </div>
    );
  }

  return (
    <div className={`fixed left-0 top-16 bottom-0 w-88 bg-card border-r border-border shadow-elevation-2 z-100 ${className}`}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 className="text-lg font-heading-semibold text-foreground">
            Analysis Tools
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggle}
            iconName="ChevronLeft"
            iconSize={16}
          />
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-border">
          {tabs?.map((tab) => (
            <button
              key={tab?.id}
              onClick={() => setActiveTab(tab?.id)}
              className={`flex-1 flex items-center justify-center space-x-2 py-3 px-2 text-sm font-body-medium transition-colors duration-200 ${
                activeTab === tab?.id
                  ? 'text-primary border-b-2 border-primary bg-primary/5' :'text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Icon name={tab?.icon} size={16} />
              <span className="hidden sm:inline">{tab?.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {activeTab === 'polygon' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-heading-semibold text-foreground mb-3">
                  Create Analysis Polygon
                </h3>
                <div className="space-y-3">
                  <Input
                    label="Polygon Name"
                    type="text"
                    placeholder="e.g., Chennai District"
                    value={polygonName}
                    onChange={(e) => setPolygonName(e?.target?.value)}
                  />
                  
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      label="Min Temp (°C)"
                      type="number"
                      value={tempThreshold?.min}
                      onChange={(e) => handleThresholdChange('min', e?.target?.value)}
                    />
                    <Input
                      label="Max Temp (°C)"
                      type="number"
                      value={tempThreshold?.max}
                      onChange={(e) => handleThresholdChange('max', e?.target?.value)}
                    />
                  </div>

                  <Button
                    variant="default"
                    onClick={handleCreatePolygon}
                    disabled={!polygonName?.trim()}
                    iconName="Plus"
                    iconPosition="left"
                    fullWidth
                  >
                    Create Polygon
                  </Button>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-heading-semibold text-foreground mb-3">
                  Drawing Tools
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    iconName="Square"
                    iconPosition="left"
                  >
                    Rectangle
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    iconName="Circle"
                    iconPosition="left"
                  >
                    Circle
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    iconName="Pen"
                    iconPosition="left"
                  >
                    Freehand
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    iconName="Trash2"
                    iconPosition="left"
                  >
                    Clear All
                  </Button>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-heading-semibold text-foreground mb-3">
                  Temperature Ranges
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-4 h-4 rounded bg-temperature-cold"></div>
                    <span className="font-data">Cold: &lt; 20°C</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-4 h-4 rounded bg-temperature-moderate"></div>
                    <span className="font-data">Moderate: 20-35°C</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <div className="w-4 h-4 rounded bg-temperature-hot"></div>
                    <span className="font-data">Hot: &gt; 35°C</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-heading-semibold text-foreground mb-3">
                  Data Configuration
                </h3>
                <div className="space-y-3">
                  <Select
                    label="Data Source"
                    options={dataSourceOptions}
                    value={dataSource}
                    onChange={setDataSource}
                  />
                  
                  <Input
                    label="Update Interval (seconds)"
                    type="number"
                    value="30"
                    min="10"
                    max="300"
                  />
                  
                  <Input
                    label="API Key"
                    type="password"
                    placeholder="Enter API key (optional)"
                  />
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-heading-semibold text-foreground mb-3">
                  Display Options
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-sm">Show temperature labels</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" defaultChecked />
                    <span className="text-sm">Auto-refresh data</span>
                  </label>
                  <label className="flex items-center space-x-2">
                    <input type="checkbox" className="rounded" />
                    <span className="text-sm">Show grid overlay</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'layers' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-heading-semibold text-foreground mb-3">
                  Map Layers
                </h3>
                <div className="space-y-3">
                  <label className="flex items-center justify-between">
                    <span className="text-sm">Temperature Overlay</span>
                    <input type="checkbox" className="rounded" defaultChecked />
                  </label>
                  <label className="flex items-center justify-between">
                    <span className="text-sm">District Boundaries</span>
                    <input type="checkbox" className="rounded" defaultChecked />
                  </label>
                  <label className="flex items-center justify-between">
                    <span className="text-sm">Weather Stations</span>
                    <input type="checkbox" className="rounded" />
                  </label>
                  <label className="flex items-center justify-between">
                    <span className="text-sm">Satellite Imagery</span>
                    <input type="checkbox" className="rounded" />
                  </label>
                </div>
              </div>

              <div className="border-t border-border pt-4">
                <h3 className="text-sm font-heading-semibold text-foreground mb-3">
                  Layer Opacity
                </h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-muted-foreground">Temperature: 80%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      defaultValue="80"
                      className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground">Boundaries: 60%</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      defaultValue="60"
                      className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ToolSidebar;
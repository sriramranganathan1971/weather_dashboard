import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const TimelineControls = ({
  position = 0,
  isPlaying = false,
  onPositionChange = () => {},
  onPlayToggle = () => {},
  onRefreshIntervalChange = () => {},
  className = ''
}) => {
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [timeRange, setTimeRange] = useState({ start: 0, end: 24 });

  const refreshOptions = [
    { value: 5, label: '5 min' },
    { value: 15, label: '15 min' },
    { value: 30, label: '30 min' },
    { value: 60, label: '1 hour' }
  ];

  const handleSliderChange = (e) => {
    const newPosition = parseInt(e?.target?.value);
    onPositionChange(newPosition);
  };

  const handleRefreshChange = (interval) => {
    setRefreshInterval(interval);
    onRefreshIntervalChange(interval);
  };

  const formatTime = (hour) => {
    return `${String(hour)?.padStart(2, '0')}:00`;
  };

  const getCurrentDateTime = () => {
    const now = new Date();
    const date = selectedDate?.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
    const time = formatTime(position);
    return `${date} ${time}`;
  };

  const jumpToTime = (hour) => {
    onPositionChange(hour);
  };

  return (
    <div className={`bg-card border-b border-border shadow-elevation-1 ${className}`}>
      <div className="px-6 py-4">
        {/* Main Timeline Controls */}
        <div className="flex items-center space-x-6 mb-4">
          {/* Play/Pause Controls */}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => jumpToTime(0)}
              iconName="SkipBack"
              iconSize={16}
            />
            <Button
              variant={isPlaying ? 'default' : 'outline'}
              size="sm"
              onClick={onPlayToggle}
              iconName={isPlaying ? 'Pause' : 'Play'}
              iconSize={16}
            >
              {isPlaying ? 'Pause' : 'Play'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => jumpToTime(23)}
              iconName="SkipForward"
              iconSize={16}
            />
          </div>

          {/* Timeline Slider */}
          <div className="flex-1 max-w-2xl">
            <div className="relative">
              <input
                type="range"
                min="0"
                max="23"
                step="1"
                value={position}
                onChange={handleSliderChange}
                className="w-full h-3 bg-muted rounded-lg appearance-none cursor-pointer timeline-slider"
                style={{
                  background: `linear-gradient(to right, #1890ff 0%, #1890ff ${(position / 23) * 100}%, #f0f0f0 ${(position / 23) * 100}%, #f0f0f0 100%)`
                }}
              />
              
              {/* Hour Markers */}
              <div className="flex justify-between text-xs text-muted-foreground mt-2 font-data">
                <span>00:00</span>
                <span>06:00</span>
                <span>12:00</span>
                <span>18:00</span>
                <span>23:59</span>
              </div>
            </div>
          </div>

          {/* Current Time Display */}
          <div className="text-right">
            <div className="text-lg font-data font-bold text-primary">
              {formatTime(position)}
            </div>
            <div className="text-xs text-muted-foreground">
              {selectedDate?.toLocaleDateString('en-IN')}
            </div>
          </div>
        </div>

        {/* Secondary Controls */}
        <div className="flex items-center justify-between">
          {/* Date Selection */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Icon name="Calendar" size={16} className="text-muted-foreground" />
              <input
                type="date"
                value={selectedDate?.toISOString()?.split('T')?.[0]}
                onChange={(e) => setSelectedDate(new Date(e.target.value))}
                className="px-3 py-1 text-sm border border-border rounded-md bg-input"
              />
            </div>

            {/* Quick Time Jumps */}
            <div className="flex items-center space-x-1">
              <span className="text-xs text-muted-foreground mr-2">Quick:</span>
              {[6, 12, 18]?.map(hour => (
                <Button
                  key={hour}
                  variant="ghost"
                  size="xs"
                  onClick={() => jumpToTime(hour)}
                  className={position === hour ? 'bg-primary/10 text-primary' : ''}
                >
                  {formatTime(hour)}
                </Button>
              ))}
            </div>
          </div>

          {/* Refresh Controls */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Icon name="RefreshCw" size={16} className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Auto-refresh:</span>
              <div className="flex space-x-1">
                {refreshOptions?.map(option => (
                  <Button
                    key={option?.value}
                    variant={refreshInterval === option?.value ? 'default' : 'ghost'}
                    size="xs"
                    onClick={() => handleRefreshChange(option?.value)}
                  >
                    {option?.label}
                  </Button>
                ))}
              </div>
            </div>

            {/* Speed Control */}
            <div className="flex items-center space-x-2">
              <Icon name="Gauge" size={16} className="text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Speed:</span>
              <select className="px-2 py-1 text-xs border border-border rounded bg-input">
                <option value="0.5">0.5x</option>
                <option value="1" selected>1x</option>
                <option value="2">2x</option>
                <option value="4">4x</option>
              </select>
            </div>
          </div>
        </div>

        {/* Progress Indicators */}
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
              <span>Live Data</span>
            </div>
            <div>
              Last updated: {new Date()?.toLocaleTimeString('en-IN', { 
                timeZone: 'Asia/Kolkata',
                hour12: false 
              })}
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <span>Progress:</span>
            <div className="w-24 h-1 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${(position / 23) * 100}%` }}
              ></div>
            </div>
            <span>{Math.round((position / 23) * 100)}%</span>
          </div>
        </div>
      </div>
      <style jsx>{`
        .timeline-slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #1890ff;
          cursor: pointer;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
          transition: all 0.2s ease-out;
        }

        .timeline-slider::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }

        .timeline-slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #1890ff;
          cursor: pointer;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.2);
          transition: all 0.2s ease-out;
        }

        .timeline-slider::-moz-range-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
};

export default TimelineControls;
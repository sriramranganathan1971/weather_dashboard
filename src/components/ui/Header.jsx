import React, { useState, useEffect } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const Header = ({ 
  timelineState = { position: 0, isPlaying: false }, 
  onTimelineChange = () => {}, 
  connectionStatus = 'connected',
  onRefresh = () => {},
  className = ''
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const handleTimelineChange = (e) => {
    const newPosition = parseInt(e?.target?.value);
    onTimelineChange({ ...timelineState, position: newPosition });
  };

  const togglePlayback = () => {
    onTimelineChange({ 
      ...timelineState, 
      isPlaying: !timelineState?.isPlaying 
    });
  };

  const getConnectionStatusColor = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'text-success';
      case 'disconnected':
        return 'text-error';
      case 'reconnecting':
        return 'text-warning';
      default:
        return 'text-muted-foreground';
    }
  };

  const getConnectionStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Wifi';
      case 'disconnected':
        return 'WifiOff';
      case 'reconnecting':
        return 'RotateCw';
      default:
        return 'Wifi';
    }
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-1000 bg-card border-b border-border shadow-elevation-1 ${className}`}>
      <div className="flex items-center justify-between h-16 px-4">
        {/* Logo and Brand */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <Icon name="CloudRain" size={20} color="white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-lg font-heading-semibold text-foreground leading-tight">
                Tamil Nadu Weather Monitor
              </h1>
              <span className="text-xs text-muted-foreground font-caption-normal">
                Real-time Temperature Analysis
              </span>
            </div>
          </div>
        </div>

        {/* Timeline Controls */}
        <div className="flex-1 max-w-2xl mx-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={togglePlayback}
              iconName={timelineState?.isPlaying ? 'Pause' : 'Play'}
              iconSize={16}
            >
              {timelineState?.isPlaying ? 'Pause' : 'Play'}
            </Button>
            
            <div className="flex-1 relative">
              <input
                type="range"
                min="0"
                max="24"
                step="1"
                value={timelineState?.position}
                onChange={handleTimelineChange}
                className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer slider"
                style={{
                  background: `linear-gradient(to right, var(--color-primary) 0%, var(--color-primary) ${(timelineState?.position / 24) * 100}%, var(--color-muted) ${(timelineState?.position / 24) * 100}%, var(--color-muted) 100%)`
                }}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1 font-data">
                <span>00:00</span>
                <span className="font-medium text-foreground">
                  {String(timelineState?.position)?.padStart(2, '0')}:00
                </span>
                <span>23:59</span>
              </div>
            </div>
          </div>
        </div>

        {/* System Status and Controls */}
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            <Icon 
              name={getConnectionStatusIcon()} 
              size={16} 
              className={`${getConnectionStatusColor()} ${connectionStatus === 'reconnecting' ? 'animate-spin' : ''}`}
            />
            <span className={`font-caption-normal capitalize ${getConnectionStatusColor()}`}>
              {connectionStatus}
            </span>
          </div>

          <div className="text-xs text-muted-foreground font-data">
            {currentTime.toLocaleTimeString('en-IN', { 
              timeZone: 'Asia/Kolkata',
              hour12: false 
            })}
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={onRefresh}
            iconName="RefreshCw"
            iconSize={16}
          >
            Refresh
          </Button>
        </div>
      </div>
      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: var(--color-primary);
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          transition: all 0.2s ease-out;
        }

        .slider::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
        }

        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: var(--color-primary);
          cursor: pointer;
          border: 2px solid white;
          box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          transition: all 0.2s ease-out;
        }

        .slider::-moz-range-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </header>
  );
};

export default Header;
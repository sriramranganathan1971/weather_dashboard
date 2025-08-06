import React, { useState, useEffect } from 'react';
import Icon from '../AppIcon';
import Button from './Button';

const StatusNotification = ({ 
  notifications = [],
  onDismiss = () => {},
  position = 'top-right',
  className = ''
}) => {
  const [visibleNotifications, setVisibleNotifications] = useState([]);

  useEffect(() => {
    setVisibleNotifications(notifications);
  }, [notifications]);

  const handleDismiss = (id) => {
    setVisibleNotifications(prev => prev?.filter(n => n?.id !== id));
    onDismiss(id);
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left':
        return 'top-20 left-4';
      case 'top-right':
        return 'top-20 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      default:
        return 'top-20 right-4';
    }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'success':
        return 'CheckCircle';
      case 'warning':
        return 'AlertTriangle';
      case 'error':
        return 'AlertCircle';
      case 'info':
        return 'Info';
      case 'temperature':
        return 'Thermometer';
      case 'connection':
        return 'Wifi';
      default:
        return 'Bell';
    }
  };

  const getNotificationColors = (type) => {
    switch (type) {
      case 'success':
        return 'border-success bg-success/10 text-success';
      case 'warning':
        return 'border-warning bg-warning/10 text-warning';
      case 'error':
        return 'border-error bg-error/10 text-error';
      case 'info':
        return 'border-primary bg-primary/10 text-primary';
      case 'temperature':
        return 'border-temperature-hot bg-temperature-hot/10 text-temperature-hot';
      case 'connection':
        return 'border-secondary bg-secondary/10 text-secondary';
      default:
        return 'border-border bg-card text-foreground';
    }
  };

  if (visibleNotifications?.length === 0) {
    return null;
  }

  return (
    <div className={`fixed z-1100 space-y-2 ${getPositionClasses()} ${className}`}>
      {visibleNotifications?.map((notification) => (
        <div
          key={notification?.id}
          className={`
            min-w-80 max-w-96 p-4 rounded-lg border shadow-elevation-2
            animate-slide-in transition-all duration-300
            ${getNotificationColors(notification?.type)}
          `}
        >
          <div className="flex items-start space-x-3">
            <Icon 
              name={getNotificationIcon(notification?.type)} 
              size={20} 
              className="flex-shrink-0 mt-0.5"
            />
            
            <div className="flex-1 min-w-0">
              {notification?.title && (
                <h4 className="font-heading-semibold text-sm mb-1">
                  {notification?.title}
                </h4>
              )}
              
              <p className="text-sm opacity-90 leading-relaxed">
                {notification?.message}
              </p>
              
              {notification?.details && (
                <div className="mt-2 text-xs opacity-75 font-data">
                  {notification?.details}
                </div>
              )}
              
              {notification?.timestamp && (
                <div className="mt-2 text-xs opacity-60">
                  {new Date(notification.timestamp)?.toLocaleTimeString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    hour12: false
                  })}
                </div>
              )}
            </div>
            
            <Button
              variant="ghost"
              size="xs"
              onClick={() => handleDismiss(notification?.id)}
              iconName="X"
              iconSize={14}
              className="flex-shrink-0 opacity-60 hover:opacity-100"
            />
          </div>
          
          {notification?.actions && notification?.actions?.length > 0 && (
            <div className="flex space-x-2 mt-3 pt-2 border-t border-current/20">
              {notification?.actions?.map((action, index) => (
                <Button
                  key={index}
                  variant={action?.variant || 'outline'}
                  size="xs"
                  onClick={action?.onClick}
                  iconName={action?.icon}
                  iconSize={12}
                >
                  {action?.label}
                </Button>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

// Auto-dismiss hook for notifications
export const useAutoNotifications = (initialNotifications = []) => {
  const [notifications, setNotifications] = useState(initialNotifications);

  const addNotification = (notification) => {
    const id = Date.now()?.toString();
    const newNotification = {
      id,
      timestamp: new Date(),
      ...notification
    };

    setNotifications(prev => [...prev, newNotification]);

    // Auto-dismiss after specified duration or default 5 seconds
    const duration = notification?.duration || 5000;
    if (duration > 0) {
      setTimeout(() => {
        dismissNotification(id);
      }, duration);
    }

    return id;
  };

  const dismissNotification = (id) => {
    setNotifications(prev => prev?.filter(n => n?.id !== id));
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  // Temperature alert helper
  const addTemperatureAlert = (region, temperature, threshold) => {
    const type = temperature > threshold?.max ? 'error' : 
                 temperature < threshold?.min ? 'warning' : 'info';
    
    return addNotification({
      type: 'temperature',
      title: `Temperature Alert - ${region}`,
      message: `Current temperature: ${temperature?.toFixed(1)}°C`,
      details: `Threshold: ${threshold?.min}°C - ${threshold?.max}°C`,
      actions: [
        {
          label: 'View Region',
          variant: 'outline',
          icon: 'MapPin',
          onClick: () => console.log('Navigate to region')
        }
      ]
    });
  };

  // Connection status helper
  const addConnectionAlert = (status, message) => {
    return addNotification({
      type: 'connection',
      title: `Connection ${status}`,
      message: message,
      duration: status === 'connected' ? 3000 : 0 // Auto-dismiss success, keep errors
    });
  };

  return {
    notifications,
    addNotification,
    dismissNotification,
    clearAllNotifications,
    addTemperatureAlert,
    addConnectionAlert
  };
};

export default StatusNotification;
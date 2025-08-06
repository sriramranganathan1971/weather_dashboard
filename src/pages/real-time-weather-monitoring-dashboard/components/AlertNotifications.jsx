import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const AlertNotifications = ({
  alerts = [],
  onDismiss = () => {},
  onViewDetails = () => {},
  position = 'top-right',
  className = ''
}) => {
  const [visibleAlerts, setVisibleAlerts] = useState([]);
  const [isExpanded, setIsExpanded] = useState(false);

  // Mock alerts data
  const mockAlerts = alerts?.length > 0 ? alerts : [
    {
      id: 'alert_1',
      type: 'temperature',
      severity: 'warning',
      title: 'High Temperature Alert',
      message: 'Madurai Region temperature exceeded 38°C threshold',
      region: 'Madurai Region',
      currentValue: 38.2,
      threshold: 35.0,
      timestamp: new Date(Date.now() - 300000), // 5 minutes ago
      isRead: false,
      actions: [
        { label: 'View Region', action: 'view', icon: 'MapPin' },
        { label: 'Adjust Threshold', action: 'configure', icon: 'Settings' }
      ]
    },
    {
      id: 'alert_2',
      type: 'connection',
      severity: 'error',
      title: 'Data Connection Lost',
      message: 'Unable to fetch temperature data from Open-Meteo API',
      timestamp: new Date(Date.now() - 600000), // 10 minutes ago
      isRead: false,
      actions: [
        { label: 'Retry Connection', action: 'retry', icon: 'RefreshCw' },
        { label: 'Check Status', action: 'status', icon: 'Activity' }
      ]
    },
    {
      id: 'alert_3',
      type: 'system',
      severity: 'info',
      title: 'Data Refresh Complete',
      message: 'Successfully updated temperature data for 3 regions',
      timestamp: new Date(Date.now() - 900000), // 15 minutes ago
      isRead: true,
      actions: []
    }
  ];

  useEffect(() => {
    setVisibleAlerts(mockAlerts);
  }, []);

  const getAlertIcon = (type, severity) => {
    if (type === 'temperature') return 'Thermometer';
    if (type === 'connection') return 'WifiOff';
    if (type === 'system') return 'Info';
    
    switch (severity) {
      case 'error':
        return 'AlertCircle';
      case 'warning':
        return 'AlertTriangle';
      case 'info':
        return 'Info';
      default:
        return 'Bell';
    }
  };

  const getAlertColors = (severity) => {
    switch (severity) {
      case 'error':
        return 'border-error bg-error/10 text-error';
      case 'warning':
        return 'border-warning bg-warning/10 text-warning';
      case 'info':
        return 'border-primary bg-primary/10 text-primary';
      case 'success':
        return 'border-success bg-success/10 text-success';
      default:
        return 'border-border bg-card text-foreground';
    }
  };

  const getPositionClasses = () => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4';
      case 'top-right':
        return 'top-4 right-4';
      case 'bottom-left':
        return 'bottom-4 left-4';
      case 'bottom-right':
        return 'bottom-4 right-4';
      default:
        return 'top-4 right-4';
    }
  };

  const handleDismiss = (id) => {
    setVisibleAlerts(prev => prev?.filter(alert => alert.id !== id));
    onDismiss(id);
  };

  const handleAction = (alert, action) => {
    switch (action?.action) {
      case 'view':
        onViewDetails(alert.region);
        break;
      case 'configure': console.log('Configure threshold for', alert.region);
        break;
      case 'retry': console.log('Retry connection');
        break;
      case 'status': console.log('Check system status');
        break;
      default:
        console.log('Unknown action:', action?.action);
    }
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return timestamp?.toLocaleDateString('en-IN');
  };

  const unreadCount = visibleAlerts?.filter(alert => !alert.isRead)?.length;

  if (visibleAlerts?.length === 0) {
    return null;
  }

  return (
    <div className={`fixed z-1100 ${getPositionClasses()} ${className}`}>
      {/* Notification Bell */}
      <div className="relative mb-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          iconName="Bell"
          iconSize={16}
          className="bg-card shadow-elevation-2 relative"
        >
          Alerts
          {unreadCount > 0 && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-error text-white text-xs rounded-full flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </div>
          )}
        </Button>
      </div>
      {/* Alerts Panel */}
      {isExpanded && (
        <div className="w-96 max-h-96 bg-card border border-border rounded-lg shadow-elevation-3 overflow-hidden animate-slide-in">
          {/* Header */}
          <div className="p-4 border-b border-border bg-muted/30">
            <div className="flex items-center justify-between">
              <h3 className="font-heading-semibold text-foreground">
                System Alerts
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-xs text-muted-foreground">
                  {unreadCount} unread
                </span>
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setIsExpanded(false)}
                  iconName="X"
                  iconSize={14}
                />
              </div>
            </div>
          </div>

          {/* Alerts List */}
          <div className="max-h-80 overflow-y-auto">
            {visibleAlerts?.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 border-b border-border/50 transition-all duration-200 hover:bg-muted/30 ${
                  !alert.isRead ? 'bg-primary/5' : ''
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className={`flex-shrink-0 p-2 rounded-full ${getAlertColors(alert.severity)}`}>
                    <Icon 
                      name={getAlertIcon(alert.type, alert.severity)} 
                      size={16}
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between mb-1">
                      <h4 className="font-heading-semibold text-sm text-foreground">
                        {alert.title}
                      </h4>
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() => handleDismiss(alert.id)}
                        iconName="X"
                        iconSize={12}
                        className="opacity-60 hover:opacity-100"
                      />
                    </div>
                    
                    <p className="text-sm text-muted-foreground mb-2 leading-relaxed">
                      {alert.message}
                    </p>
                    
                    {/* Temperature Alert Details */}
                    {alert.type === 'temperature' && alert.currentValue && (
                      <div className="flex items-center space-x-4 text-xs mb-2">
                        <div className="flex items-center space-x-1">
                          <span className="text-muted-foreground">Current:</span>
                          <span className="font-data font-bold text-error">
                            {alert.currentValue?.toFixed(1)}°C
                          </span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <span className="text-muted-foreground">Threshold:</span>
                          <span className="font-data">
                            {alert.threshold?.toFixed(1)}°C
                          </span>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {formatTime(alert.timestamp)}
                      </span>
                      
                      {!alert.isRead && (
                        <div className="w-2 h-2 bg-primary rounded-full"></div>
                      )}
                    </div>
                    
                    {/* Action Buttons */}
                    {alert.actions && alert.actions?.length > 0 && (
                      <div className="flex space-x-2 mt-3">
                        {alert.actions?.map((action, index) => (
                          <Button
                            key={index}
                            variant="outline"
                            size="xs"
                            onClick={() => handleAction(alert, action)}
                            iconName={action?.icon}
                            iconSize={12}
                          >
                            {action?.label}
                          </Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-border bg-muted/30">
            <div className="flex items-center justify-between text-xs">
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setVisibleAlerts(prev => prev?.map(alert => ({ ...alert, isRead: true })))}
                iconName="CheckCheck"
                iconSize={12}
              >
                Mark All Read
              </Button>
              
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setVisibleAlerts([])}
                iconName="Trash2"
                iconSize={12}
                className="text-error hover:text-error"
              >
                Clear All
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Quick Alert Toasts */}
      {!isExpanded && visibleAlerts?.slice(0, 3)?.map((alert, index) => (
        !alert.isRead && (
          <div
            key={alert.id}
            className={`mb-2 min-w-80 max-w-96 p-3 rounded-lg border shadow-elevation-2 animate-slide-in ${getAlertColors(alert.severity)}`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-start space-x-2">
              <Icon 
                name={getAlertIcon(alert.type, alert.severity)} 
                size={16} 
                className="flex-shrink-0 mt-0.5"
              />
              
              <div className="flex-1 min-w-0">
                <h4 className="font-heading-semibold text-sm mb-1">
                  {alert.title}
                </h4>
                <p className="text-xs opacity-90 leading-relaxed">
                  {alert.message}
                </p>
                
                {alert.type === 'temperature' && alert.currentValue && (
                  <div className="text-xs mt-1 font-data">
                    {alert.currentValue?.toFixed(1)}°C (Threshold: {alert.threshold?.toFixed(1)}°C)
                  </div>
                )}
              </div>
              
              <Button
                variant="ghost"
                size="xs"
                onClick={() => handleDismiss(alert.id)}
                iconName="X"
                iconSize={12}
                className="flex-shrink-0 opacity-60 hover:opacity-100"
              />
            </div>
          </div>
        )
      ))}
    </div>
  );
};

export default AlertNotifications;
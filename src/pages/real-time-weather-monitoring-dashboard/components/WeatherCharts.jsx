import React, { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';

const WeatherCharts = ({
  polygons = [],
  timelinePosition = 0,
  temperatureThresholds = { cold: 20, hot: 35 },
  className = ''
}) => {
  const [activeChart, setActiveChart] = useState('temperature-trend');
  const [chartData, setChartData] = useState([]);
  const [animationKey, setAnimationKey] = useState(0);

  // Generate mock data for demonstration
  const generateChartData = () => {
    const hours = Array.from({ length: 24 }, (_, i) => i);
    
    return hours?.map(hour => {
      const baseTemp = 25 + Math.sin((hour - 6) * Math.PI / 12) * 10;
      const variance = Math.random() * 6 - 3;
      
      return {
        hour: `${String(hour)?.padStart(2, '0')}:00`,
        temperature: Math.round((baseTemp + variance) * 10) / 10,
        humidity: Math.round((60 + Math.sin(hour * Math.PI / 12) * 20 + Math.random() * 10)),
        precipitation: Math.max(0, Math.round((Math.sin((hour - 12) * Math.PI / 8) * 2 + Math.random() * 3) * 10) / 10),
        windSpeed: Math.round((8 + Math.sin(hour * Math.PI / 6) * 4 + Math.random() * 2) * 10) / 10,
        pressure: Math.round((1013 + Math.sin(hour * Math.PI / 12) * 5 + Math.random() * 2) * 10) / 10,
        current: hour === timelinePosition
      };
    });
  };

  const generateRegionalData = () => {
    return polygons?.slice(0, 6)?.map(polygon => ({
      name: polygon?.name?.split(' ')?.[0] || `Region ${polygon?.id?.slice(-1)}`,
      temperature: polygon?.temperature || Math.round((Math.random() * 20 + 20) * 10) / 10,
      humidity: Math.round((Math.random() * 40 + 40)),
      precipitation: Math.round((Math.random() * 5) * 10) / 10,
      status: polygon?.status || 'normal'
    }));
  };

  const generateActivityData = () => {
    const regions = ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tirupur', 'Vellore'];
    return Array.from({ length: 12 }, (_, i) => ({
      month: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']?.[i],
      hotDays: Math.round(Math.random() * 15 + 5),
      normalDays: Math.round(Math.random() * 10 + 15),
      coldDays: Math.round(Math.random() * 5 + 2)
    }));
  };

  useEffect(() => {
    setChartData(generateChartData());
    setAnimationKey(prev => prev + 1);
  }, [timelinePosition, polygons]);

  const chartTypes = [
    { id: 'temperature-trend', label: 'Temperature Trend', icon: 'TrendingUp' },
    { id: 'weather-overview', label: 'Weather Overview', icon: 'Cloud' },
    { id: 'regional-comparison', label: 'Regional Analysis', icon: 'MapPin' },
    { id: 'weather-activity', label: 'Weather Activity', icon: 'Activity' }
  ];

  const getTemperatureColor = (temp) => {
    if (temp < temperatureThresholds?.cold) return '#3b82f6';
    if (temp > temperatureThresholds?.hot) return '#ef4444';
    return '#f59e0b';
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;

    return (
      <div className="bg-card border border-border rounded-lg shadow-lg p-3 text-sm">
        <p className="font-semibold text-foreground mb-2">{label}</p>
        {payload?.map((entry, index) => (
          <p key={index} className="text-muted-foreground">
            <span 
              className="inline-block w-3 h-3 rounded mr-2" 
              style={{ backgroundColor: entry?.color }}
            ></span>
            {entry?.name}: <span className="font-semibold text-foreground">{entry?.value}</span>
            {entry?.name === 'Temperature' && '°C'}
            {entry?.name === 'Humidity' && '%'}
            {entry?.name === 'Precipitation' && 'mm'}
            {entry?.name === 'Wind Speed' && ' km/h'}
          </p>
        ))}
      </div>
    );
  };

  const renderTemperatureTrend = () => (
    <motion.div 
      key={`temp-${animationKey}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis 
            dataKey="hour" 
            stroke="#6b7280"
            fontSize={12}
          />
          <YAxis 
            stroke="#6b7280"
            fontSize={12}
            domain={['dataMin - 2', 'dataMax + 2']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Line
            type="monotone"
            dataKey="temperature"
            name="Temperature"
            stroke="#8b5cf6"
            strokeWidth={3}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 6, strokeWidth: 2 }}
            animationDuration={1000}
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  );

  const renderWeatherOverview = () => (
    <motion.div 
      key={`overview-${animationKey}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={chartData}>
          <defs>
            <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="humidityGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
          <YAxis stroke="#6b7280" fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Area
            type="monotone"
            dataKey="temperature"
            name="Temperature"
            stackId="1"
            stroke="#8b5cf6"
            fill="url(#tempGradient)"
            animationDuration={1000}
          />
          <Area
            type="monotone"
            dataKey="humidity"
            name="Humidity"
            stackId="2"
            stroke="#06b6d4"
            fill="url(#humidityGradient)"
            animationDuration={1200}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );

  const renderRegionalComparison = () => (
    <motion.div 
      key={`regional-${animationKey}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={generateRegionalData()}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
          <YAxis stroke="#6b7280" fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Bar 
            dataKey="temperature" 
            name="Temperature"
            fill="#8b5cf6"
            radius={[4, 4, 0, 0]}
            animationDuration={1000}
          />
          <Bar 
            dataKey="humidity" 
            name="Humidity"
            fill="#06b6d4"
            radius={[4, 4, 0, 0]}
            animationDuration={1200}
          />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  );

  const renderWeatherActivity = () => (
    <motion.div 
      key={`activity-${animationKey}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={generateActivityData()}>
          <defs>
            <linearGradient id="hotGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="normalGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="coldGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
          <YAxis stroke="#6b7280" fontSize={12} />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          <Area
            type="monotone"
            dataKey="hotDays"
            name="Hot Days"
            stackId="1"
            stroke="#ef4444"
            fill="url(#hotGradient)"
            animationDuration={1000}
          />
          <Area
            type="monotone"
            dataKey="normalDays"
            name="Normal Days"
            stackId="1"
            stroke="#10b981"
            fill="url(#normalGradient)"
            animationDuration={1200}
          />
          <Area
            type="monotone"
            dataKey="coldDays"
            name="Cold Days"
            stackId="1"
            stroke="#3b82f6"
            fill="url(#coldGradient)"
            animationDuration={1400}
          />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );

  const renderChart = () => {
    switch (activeChart) {
      case 'temperature-trend':
        return renderTemperatureTrend();
      case 'weather-overview':
        return renderWeatherOverview();
      case 'regional-comparison':
        return renderRegionalComparison();
      case 'weather-activity':
        return renderWeatherActivity();
      default:
        return renderTemperatureTrend();
    }
  };

  return (
    <div className={`bg-card rounded-lg border border-border shadow-sm ${className}`}>
      {/* Chart Header */}
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-heading-semibold text-foreground">
            Weather Analytics Dashboard
          </h3>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 rounded-full bg-success animate-pulse"></div>
              <span className="text-xs text-muted-foreground">Live Data</span>
            </div>
          </div>
        </div>

        {/* Chart Type Selector */}
        <div className="flex flex-wrap gap-2">
          {chartTypes?.map(chart => (
            <Button
              key={chart?.id}
              variant={activeChart === chart?.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveChart(chart?.id)}
              iconName={chart?.icon}
              iconSize={14}
              className="text-xs"
            >
              {chart?.label}
            </Button>
          ))}
        </div>
      </div>
      {/* Chart Content */}
      <div className="p-6">
        {/* Current Time Indicator */}
        <div className="mb-4 p-3 bg-muted/30 rounded-lg border border-border">
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-2">
              <Icon name="Clock" size={16} className="text-primary" />
              <span className="text-foreground font-medium">
                Current Time: {String(timelinePosition)?.padStart(2, '0')}:00 IST
              </span>
            </div>
            <div className="text-muted-foreground">
              Data refreshed automatically
            </div>
          </div>
        </div>

        {/* Chart Rendering */}
        <div className="relative">
          {renderChart()}
          
          {/* Chart Loading Overlay */}
          {animationKey > 1 && (
            <motion.div
              className="absolute inset-0 bg-background/50 flex items-center justify-center rounded-lg"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.5 }}
              style={{ pointerEvents: 'none' }}
            >
              <div className="flex items-center space-x-2 text-primary">
                <Icon name="RefreshCw" size={20} className="animate-spin" />
                <span className="text-sm font-medium">Updating data...</span>
              </div>
            </motion.div>
          )}
        </div>

        {/* Chart Statistics */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="text-xs text-muted-foreground">Avg Temperature</div>
            <div className="text-lg font-data font-bold text-primary">
              {chartData?.length > 0 
                ? (chartData?.reduce((sum, item) => sum + item?.temperature, 0) / chartData?.length)?.toFixed(1)
                : '0.0'
              }°C
            </div>
          </div>
          
          <div className="p-3 bg-blue-100 rounded-lg border border-blue-200">
            <div className="text-xs text-muted-foreground">Peak Temperature</div>
            <div className="text-lg font-data font-bold text-blue-600">
              {chartData?.length > 0 
                ? Math.max(...chartData?.map(item => item?.temperature))?.toFixed(1)
                : '0.0'
              }°C
            </div>
          </div>
          
          <div className="p-3 bg-green-100 rounded-lg border border-green-200">
            <div className="text-xs text-muted-foreground">Active Regions</div>
            <div className="text-lg font-data font-bold text-green-600">
              {polygons?.length || 0}
            </div>
          </div>
          
          <div className="p-3 bg-purple-100 rounded-lg border border-purple-200">
            <div className="text-xs text-muted-foreground">Data Points</div>
            <div className="text-lg font-data font-bold text-purple-600">
              {chartData?.length * (polygons?.length || 1)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherCharts;
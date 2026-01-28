import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { io } from 'socket.io-client';
import { QRCodeCanvas } from 'qrcode.react';
import { Smartphone, Monitor, Plus, X, Navigation, Users, Wifi, WifiOff, Clock } from 'lucide-react';


// --- ICONS CONFIGURATION ---
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const createPulseIcon = (color, isOffline) => L.divIcon({
    className: 'bg-transparent',
    html: `<div class="relative group">
           ${!isOffline ? `<div class="w-4 h-4 rounded-full animate-ping absolute top-0 left-0 opacity-75" style="background-color: ${color}"></div>` : ''}
           <div class="w-4 h-4 rounded-full border-2 border-white relative z-10 shadow-[0_0_10px_${color}] ${isOffline ? 'grayscale opacity-50' : ''}" style="background-color: ${color}"></div>
         </div>`,
    iconSize: [20, 20],
    iconAnchor: [10, 10]
});
// ----------------------------

const SOCKET_URL = `http://${window.location.hostname}:3001`;

function MapUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.flyTo(center, 16, { duration: 1.5 });
        }
    }, [center]);
    return null;
}

// Simple time ago format
const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
};

export default function RealMapWidget() {
    const [devices, setDevices] = useState([]);
    const [myLocation, setMyLocation] = useState(null);
    const [socket, setSocket] = useState(null);
    const [deviceID, setDeviceID] = useState(null);
    const [serverInfo, setServerInfo] = useState(null);
    const [showQR, setShowQR] = useState(false);
    const [trails, setTrails] = useState({});
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [focusedDevice, setFocusedDevice] = useState(null);

    // --- PERSISTENT IDENTITY ---
    useEffect(() => {
        let storedId = localStorage.getItem('tracker_device_id');
        if (!storedId) {
            storedId = `DEV-${Math.floor(Math.random() * 10000)}`;
            localStorage.setItem('tracker_device_id', storedId);
        }
        setDeviceID(storedId);
    }, []);

    // --- SOCKET & GPS LOGIC ---
    useEffect(() => {
        const newSocket = io(SOCKET_URL);
        setSocket(newSocket);

        newSocket.on('serverInfo', (info) => setServerInfo(info));

        newSocket.on('devicesUpdate', (activeDevices) => {
            setDevices(activeDevices);

            // Separate trails logic if needed (only for online devices usually)
        });

        return () => newSocket.close();
    }, []);

    useEffect(() => {
        if (!socket || !deviceID) return;

        if ("geolocation" in navigator) {
            const watchId = navigator.geolocation.watchPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    setMyLocation([latitude, longitude]);
                    socket.emit('updateLocation', {
                        id: deviceID,
                        lat: latitude,
                        lng: longitude,
                        type: window.innerWidth < 768 ? 'Mobile' : 'Desktop'
                    });
                },
                (err) => console.error(err),
                { enableHighAccuracy: true }
            );
            return () => navigator.geolocation.clearWatch(watchId);
        }
    }, [socket, deviceID]);
    // --------------------------

    const handleFocus = (dev) => {
        setFocusedDevice([dev.lat, dev.lng]);
        // Zoom map
    };

    const center = focusedDevice || myLocation || (devices.length > 0 ? [devices[0].lat, devices[0].lng] : [20.59, 78.96]);
    const connectUrl = serverInfo ? `http://${serverInfo.ip}:5173` : 'Scanning...';

    return (
        <div className="h-screen w-screen relative bg-black overflow-hidden flex">

            {/* 1. LEFT SIDEBAR */}
            <div className={`absolute top-4 left-4 z-[1000] w-80 bg-ui-black/95 backdrop-blur-md border border-ui-border rounded-lg shadow-2xl transition-transform duration-300 flex flex-col max-h-[90vh] ${sidebarOpen ? 'translate-x-0' : '-translate-x-[110%]'}`}>

                <div className="p-4 border-b border-ui-border flex justify-between items-center bg-white/5">
                    <h1 className="text-brand-primary font-bold tracking-wider flex items-center gap-2">
                        <Navigation size={18} /> GPS COMMAND
                    </h1>
                    <div className="flex items-center gap-2 text-xs text-brand-secondary">
                        <div className={`w-2 h-2 rounded-full ${socket?.connected ? 'bg-green-500' : 'bg-red-500'}`}></div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                    {devices.length === 0 && (
                        <div className="text-gray-500 text-xs text-center p-4">No devices recorded.</div>
                    )}
                    {devices.map(dev => (
                        <div
                            key={dev.id}
                            onClick={() => handleFocus(dev)}
                            className={`p-3 rounded border transition-all cursor-pointer group ${dev.status === 'online' ? 'bg-brand-primary/10 border-brand-primary/30' : 'bg-white/5 border-white/5 grayscale'}`}
                        >
                            <div className="flex justify-between items-center mb-1">
                                <span className={`font-bold text-sm ${dev.status === 'online' ? 'text-white' : 'text-gray-500'}`}>{dev.id} {dev.id === deviceID && '(YOU)'}</span>
                                {dev.type === 'Mobile' ? <Smartphone size={14} className="opacity-50" /> : <Monitor size={14} className="opacity-50" />}
                            </div>

                            <div className="flex items-center gap-2 text-[10px] text-gray-400 font-mono mb-2">
                                <span>{dev.status === 'online' ? 'LIVE SIGNAL' : 'LAST KNOWN'}</span>
                                <span className="text-gray-600">|</span>
                                <span>{dev.lat.toFixed(4)}, {dev.lng.toFixed(4)}</span>
                            </div>

                            <div className="flex justify-between items-center text-[10px]">
                                <div className={`flex items-center gap-1 ${dev.status === 'online' ? 'text-green-500' : 'text-red-500/70'}`}>
                                    {dev.status === 'online' ? <Wifi size={10} /> : <WifiOff size={10} />}
                                    {dev.status === 'online' ? 'ONLINE' : timeAgo(dev.lastSeen)}
                                </div>
                                <div className="opacity-0 group-hover:opacity-100 text-brand-primary uppercase tracking-wider font-bold">
                                    LOCATE
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="p-3 border-t border-ui-border bg-white/5">
                    <button
                        onClick={() => setShowQR(true)}
                        className="w-full bg-brand-primary text-black py-3 rounded font-bold text-sm flex items-center justify-center gap-2 hover:bg-white transition-colors shadow-lg shadow-brand-primary/20"
                    >
                        <Plus size={16} /> ADD NEW DEVICE
                    </button>
                </div>
            </div>

            {!sidebarOpen && (
                <button onClick={() => setSidebarOpen(true)} className="absolute top-4 left-4 z-[1000] p-2 bg-brand-primary text-black rounded shadow-lg">
                    <Users size={20} />
                </button>
            )}

            {/* 2. MAIN MAP */}
            <div className="flex-1 h-full w-full">
                <MapContainer
                    center={center}
                    zoom={15}
                    style={{ height: '100%', width: '100%', background: '#050505' }}
                    zoomControl={false}
                >
                    <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
                    <MapUpdater center={center} />

                    {devices.map((device) => (
                        <React.Fragment key={device.id}>
                            <Marker
                                position={[device.lat, device.lng]}
                                icon={createPulseIcon(device.type === 'Mobile' ? '#ff3838' : '#00ff9d', device.status === 'offline')}
                                opacity={device.status === 'offline' ? 0.6 : 1}
                            >
                                <Tooltip offset={[0, -20]} direction="top" opacity={1} permanent>
                                    <div className="text-center">
                                        <span className="font-bold font-mono text-xs block">{device.id}</span>
                                        {device.status === 'offline' && <span className="text-[9px] text-red-500 uppercase font-bold">OFFLINE</span>}
                                    </div>
                                </Tooltip>
                            </Marker>
                        </React.Fragment>
                    ))}
                </MapContainer>
            </div>

            {/* 3. QR CODE MODAL */}
            {showQR && (
                <div className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-ui-panel border border-brand-primary p-6 rounded-lg shadow-2xl max-w-sm w-full relative">
                        <button onClick={() => setShowQR(false)} className="absolute top-2 right-2 text-gray-500 hover:text-white p-1"><X size={20} /></button>

                        <div className="text-center space-y-4">
                            <div>
                                <h2 className="text-2xl font-bold text-white tracking-widest">PAIR DEVICE</h2>
                                <p className="text-xs text-gray-400">Scan this code to link permanently</p>
                            </div>

                            <div className="bg-white p-4 rounded-lg w-fit mx-auto shadow-[0_0_20px_rgba(255,255,255,0.1)]">
                                <QRCodeCanvas value={connectUrl} size={200} />
                            </div>

                            <div className="bg-black/50 p-3 rounded border border-white/10">
                                <p className="text-[10px] text-gray-400 mb-1">OR OPEN LINK MANUALLY</p>
                                <code className="block text-brand-primary text-sm font-mono break-all selection:bg-brand-primary selection:text-black">
                                    {connectUrl}
                                </code>
                            </div>

                            <div className="flex items-center gap-2 justify-center text-[10px] text-brand-secondary bg-brand-secondary/10 p-2 rounded">
                                <Clock size={12} />
                                <span>Device will be saved to History automatically.</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

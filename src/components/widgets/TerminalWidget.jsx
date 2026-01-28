import React, { useEffect, useRef, useState } from 'react';

const LOG_MESSAGES = [
    "Packet filtered: 192.168.1.44 [Blocked]",
    "Establishing secure connection...",
    "Handshake successful. Token verified.",
    "Scanning ports... [22, 80, 443]",
    "Anomaly detected in sector 7G",
    "Rerouting traffic via proxy node #492",
    "Updating encryption keys...",
    "Data packet synchronized.",
    "Warning: High latency in region EU-West",
    "System optimized. Performance +12%",
    "User login attempt: ADMIN [Success]",
    "Downloading patch v2.4.1...",
    "Firewall integrity: 98%"
];

export default function TerminalWidget() {
    const [logs, setLogs] = useState([]);
    const bottomRef = useRef(null);

    useEffect(() => {
        const interval = setInterval(() => {
            const msg = LOG_MESSAGES[Math.floor(Math.random() * LOG_MESSAGES.length)];
            setLogs(prev => [...prev.slice(-20), { id: Date.now(), text: msg, time: new Date().toLocaleTimeString() }]);
        }, 800);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [logs]);

    return (
        <div className="h-full flex flex-col font-mono text-xs">
            <div className="flex-1 overflow-y-auto scrollbar-hide space-y-1">
                {logs.map((log, i) => (
                    <div key={log.id + i} className="flex gap-2">
                        <span className="text-gray-500">[{log.time}]</span>
                        <span className="text-brand-primary/80">{log.text}</span>
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>
        </div>
    );
}

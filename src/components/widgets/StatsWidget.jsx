import React, { useState, useEffect } from 'react';

const METRICS = [
    { label: 'CPU CORE 1', color: 'bg-brand-primary' },
    { label: 'CPU CORE 2', color: 'bg-brand-primary' },
    { label: 'MEMORY', color: 'bg-brand-secondary' },
    { label: 'NETWORK', color: 'bg-brand-alert' },
];

export default function StatsWidget() {
    const [values, setValues] = useState(METRICS.map(() => 50));

    useEffect(() => {
        const interval = setInterval(() => {
            setValues(prev => prev.map(v => Math.min(100, Math.max(0, v + (Math.random() * 20 - 10)))));
        }, 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full flex flex-col justify-center gap-4">
            {METRICS.map((m, i) => (
                <div key={m.label} className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-400">
                        <span>{m.label}</span>
                        <span>{Math.round(values[i])}%</span>
                    </div>
                    <div className="h-2 w-full bg-ui-dark rounded-sm overflow-hidden border border-ui-border">
                        <div
                            className={`h-full ${m.color} transition-all duration-500`}
                            style={{ width: `${values[i]}%` }}
                        ></div>
                    </div>
                </div>
            ))}
        </div>
    );
}

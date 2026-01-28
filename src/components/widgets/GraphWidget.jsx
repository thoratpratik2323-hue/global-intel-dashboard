import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function GraphWidget() {
    const [data, setData] = useState([]);

    useEffect(() => {
        // Initial data
        const initial = Array.from({ length: 20 }, (_, i) => ({
            name: i,
            value: Math.floor(Math.random() * 100)
        }));
        setData(initial);

        const interval = setInterval(() => {
            setData(current => {
                const next = [...current.slice(1)];
                next.push({
                    name: current[current.length - 1].name + 1,
                    value: Math.max(10, Math.min(90, current[current.length - 1].value + (Math.random() * 40 - 20)))
                });
                return next;
            });
        }, 200);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full min-h-[150px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                    <defs>
                        <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#00ff9d" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#00ff9d" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="name" hide />
                    <YAxis hide domain={[0, 100]} />
                    <Tooltip
                        contentStyle={{ backgroundColor: '#111', borderColor: '#333' }}
                        itemStyle={{ color: '#00ff9d' }}
                        labelStyle={{ display: 'none' }}
                    />
                    <Area
                        type="monotone"
                        dataKey="value"
                        stroke="#00ff9d"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorValue)"
                        isAnimationActive={false}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    );
}

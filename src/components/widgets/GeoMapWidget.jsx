import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const NODES_COUNT = 15;

export default function GeoMapWidget() {
    const [nodes, setNodes] = useState([]);
    const [threat, setThreat] = useState(null);

    useEffect(() => {
        // Generate static nodes
        const newNodes = Array.from({ length: NODES_COUNT }).map((_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
        }));
        setNodes(newNodes);

        // Random threat simulator
        const interval = setInterval(() => {
            if (Math.random() > 0.7) {
                const target = Math.floor(Math.random() * NODES_COUNT);
                setThreat(target);
                setTimeout(() => setThreat(null), 1000);
            }
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="h-full w-full relative bg-ui-black overflow-hidden border border-ui-border/30 rounded">
            {/* Grid Lines */}
            <div className="absolute inset-0 grid grid-cols-6 grid-rows-4 divide-x divide-y divide-ui-border/20 pointer-events-none">
                {Array.from({ length: 24 }).map((_, i) => <div key={i}></div>)}
            </div>

            <svg className="w-full h-full absolute inset-0 p-4">
                {/* Connections */}
                {nodes.map((node, i) => (
                    nodes.slice(i + 1, i + 3).map((target, j) => (
                        <line
                            key={`line-${i}-${j}`}
                            x1={`${node.x}%`}
                            y1={`${node.y}%`}
                            x2={`${target.x}%`}
                            y2={`${target.y}%`}
                            stroke="#00ff9d"
                            strokeWidth="0.5"
                            opacity="0.2"
                        />
                    ))
                ))}

                {/* Nodes */}
                {nodes.map((node) => (
                    <g key={node.id}>
                        <circle
                            cx={`${node.x}%`}
                            cy={`${node.y}%`}
                            r="2"
                            fill={threat === node.id ? '#ff3838' : '#00ff9d'}
                            className="transition-colors duration-300"
                        />
                        {threat === node.id && (
                            <circle
                                cx={`${node.x}%`}
                                cy={`${node.y}%`}
                                r="10"
                                stroke="#ff3838"
                                strokeWidth="1"
                                fill="none"
                                className="animate-ping"
                            />
                        )}
                    </g>
                ))}
            </svg>

            {threat !== null && (
                <div className="absolute top-2 right-2 flex items-center gap-2 bg-brand-alert/10 border border-brand-alert px-2 py-1 rounded">
                    <div className="w-2 h-2 bg-brand-alert rounded-full animate-pulse"></div>
                    <span className="text-[10px] text-brand-alert font-bold">THREAT DETECTED</span>
                </div>
            )}
        </div>
    );
}

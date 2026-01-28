import React, { useRef } from 'react';
import { twMerge } from 'tailwind-merge';
import { sfx } from '../../utils/SoundFx';
import { Maximize2, Minimize2 } from 'lucide-react';

export default function Card({ children, className, title, active = false, onExpand, isExpanded }) {
    const cardRef = useRef(null);

    const handleMouseEnter = () => {
        // sfx.playHover(); // Optional: can be too noisy
    };

    const handleClick = (e) => {
        // Only play click if not clicking a button inside
        if (e.target.tagName !== 'BUTTON') {
            // sfx.playClick();
        }
    };

    return (
        <div
            ref={cardRef}
            onMouseEnter={handleMouseEnter}
            onClick={handleClick}
            className={twMerge(
                "relative bg-ui-panel/80 backdrop-blur-md border border-ui-border overflow-hidden transition-all duration-500 flex flex-col",
                active && "border-brand-primary/50 shadow-[0_0_20px_rgba(0,255,157,0.05)]",
                isExpanded ? "fixed inset-2 z-[9999] rounded shadow-2xl bg-ui-black/95" : "rounded-sm hover:border-brand-secondary/30",
                className
            )}
        >
            {/* Header */}
            {title && (
                <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-white/5 shrink-0">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 bg-brand-primary rounded-full animate-pulse"></div>
                        <h3 className="text-[10px] font-bold text-brand-secondary tracking-[0.2em] uppercase">{title}</h3>
                    </div>

                    {onExpand && (
                        <button
                            onClick={(e) => { e.stopPropagation(); onExpand(); sfx.playClick(); }}
                            className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-brand-primary transition-colors"
                        >
                            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
                        </button>
                    )}
                </div>
            )}

            {/* Content */}
            <div className="flex-1 relative overflow-hidden">
                {children}
            </div>

            {/* Decorative Corners (Only in default mode) */}
            {!isExpanded && (
                <>
                    <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-brand-primary/50 pointer-events-none"></div>
                    <div className="absolute top-0 right-0 w-2 h-2 border-t border-r border-brand-primary/50 pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-2 h-2 border-b border-l border-brand-primary/50 pointer-events-none"></div>
                    <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-brand-primary/50 pointer-events-none"></div>
                </>
            )}
        </div>
    );
}

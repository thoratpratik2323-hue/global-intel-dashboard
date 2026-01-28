import React, { useState, useEffect } from 'react';
import { Shield, Radio, Wifi, Zap, Mic, Volume2, VolumeX } from 'lucide-react';
import { useVoiceCommand } from '../../hooks/useVoiceCommand';
import { sfx } from '../../utils/SoundFx';

export default function Header() {
    const [time, setTime] = useState(new Date());
    const [soundEnabled, setSoundEnabled] = useState(true);
    const { listening, startListening, lastCommand } = useVoiceCommand();

    useEffect(() => {
        const interval = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const toggleSound = () => {
        const enabled = sfx.toggle();
        setSoundEnabled(enabled);
        if (enabled) sfx.playClick();
    };

    return (
        <header className="flex items-center justify-between px-6 py-3 border-b border-ui-border bg-ui-dark/90 backdrop-blur top-0 z-50 sticky select-none">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-brand-primary cursor-pointer hover:opacity-80 transition-opacity" onClick={() => sfx.playStartup()}>
                    <Shield className="w-6 h-6 animate-pulse-fast" />
                    <h1 className="text-xl font-bold tracking-wider text-glow uppercase">Global Intel</h1>
                </div>
                <div className="h-6 w-px bg-ui-border mx-2"></div>
                <div className="flex items-center gap-2 text-xs text-brand-secondary">
                    <span className="opacity-70">SYSTEM STATUS:</span>
                    <span className="text-brand-primary font-bold">ONLINE</span>
                </div>
            </div>

            {lastCommand && (
                <div className="absolute left-1/2 -translate-x-1/2 text-xs font-mono text-brand-primary bg-brand-primary/10 px-2 py-1 rounded border border-brand-primary/20 animate-pulse">
                    COMMAND: "{lastCommand}"
                </div>
            )}

            <div className="flex items-center gap-6 text-sm">

                {/* Voice Trigger */}
                <button
                    onClick={startListening}
                    onMouseEnter={() => sfx.playHover()}
                    className={`flex items-center gap-2 px-2 py-1 rounded transition-all ${listening ? 'text-brand-alert bg-brand-alert/10 animate-pulse' : 'text-gray-400 hover:text-brand-primary'}`}
                >
                    <Mic className="w-4 h-4" />
                    <span>{listening ? 'LISTENING...' : 'VOICE'}</span>
                </button>

                {/* Sound Toggle */}
                <button
                    onClick={toggleSound}
                    onMouseEnter={() => sfx.playHover()}
                    className="flex items-center gap-2 text-gray-400 hover:text-brand-primary transition-colors"
                >
                    {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                </button>

                <div className="flex items-center gap-2 text-gray-400">
                    <Wifi className="w-4 h-4" />
                    <span>842 Mbps</span>
                </div>
                <div className="flex items-center gap-2 text-brand-alert">
                    <Radio className="w-4 h-4 animate-spin-slow" />
                    <span>LIVE FEEDS: 7</span>
                </div>
                <div className="text-brand-primary font-mono text-lg font-bold border border-brand-primary/30 px-3 py-1 rounded bg-brand-primary/5">
                    {time.toLocaleTimeString('en-US', { hour12: false })} UTC
                </div>
            </div>
        </header>
    );
}

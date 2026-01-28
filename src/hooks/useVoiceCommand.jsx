import { useState, useEffect, useCallback } from 'react';
import { sfx } from '../utils/SoundFx';

export function useVoiceCommand() {
    const [listening, setListening] = useState(false);
    const [transcript, setTranscript] = useState('');
    const [lastCommand, setLastCommand] = useState(null);

    const startListening = useCallback(() => {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.warn("Speech recognition not supported");
            return;
        }

        // SFX
        sfx.playTone(800, 'sine', 0.1);

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
            setListening(true);
        };

        recognition.onresult = (event) => {
            const last = event.results.length - 1;
            const text = event.results[last][0].transcript.toLowerCase();
            setTranscript(text);
            setLastCommand(text);
            console.log("Voice Command:", text);

            // Process commands
            if (text.includes("status")) {
                sfx.playStartup(); // Just for feedback
            } else if (text.includes("alert")) {
                sfx.playAlert();
            }
        };

        recognition.onend = () => {
            setListening(false);
            // SFX End
            sfx.playTone(600, 'sine', 0.1);
        };

        recognition.start();
    }, []);

    return { listening, transcript, lastCommand, startListening };
}

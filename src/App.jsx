import React from 'react';
import RealMapWidget from './components/widgets/RealMapWidget';
import { sfx } from './utils/SoundFx';

function App() {
  const handleInteraction = () => {
    if (sfx.ctx.state === 'suspended') sfx.ctx.resume();
  }

  return (
    <div className="h-screen w-screen bg-black text-white overflow-hidden"
      onClick={handleInteraction}>
      {/* Pure Map Experience */}
      <RealMapWidget />
    </div>
  );
}

export default App;

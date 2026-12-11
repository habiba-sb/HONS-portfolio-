import { useCallback, useState } from 'react';
import { Warp } from './components/Warp';
import { hasAnyProgress, progressStore } from './engine/progress';
import { GameScreen, type GameStart } from './screens/GameScreen';
import { MissionComplete } from './screens/MissionComplete';
import { TitleScreen } from './screens/TitleScreen';

type Screen = 'title' | 'game' | 'ending';

export function App() {
  const [screen, setScreen] = useState<Screen>('title');
  const [start, setStart] = useState<GameStart & { key: number }>({ room: 'player', intro: true, key: 0 });
  const [warp, setWarp] = useState<{ mid: () => void; key: number } | null>(null);

  const runWarp = useCallback((mid: () => void) => setWarp({ mid, key: Date.now() }), []);
  const play = useCallback((s: GameStart) => runWarp(() => { setStart({ ...s, key: Date.now() }); setScreen('game'); }), [runWarp]);

  return (
    <main className="app">
      {screen === 'title' && (
        <TitleScreen
          canContinue={hasAnyProgress(progressStore.get())}
          onStart={(mode) => play(mode === 'continue' ? { room: 'hub', intro: false } : { room: 'player', intro: true })}
        />
      )}
      {screen === 'game' && <GameScreen key={start.key} start={start} runWarp={runWarp} onFinish={() => setScreen('ending')} onTitle={() => setScreen('title')} />}
      {screen === 'ending' && <MissionComplete onReturn={() => play({ room: 'hub', intro: false })} onTitle={() => setScreen('title')} />}
      {warp && <Warp key={warp.key} onMid={warp.mid} onEnd={() => setWarp(null)} />}
    </main>
  );
}

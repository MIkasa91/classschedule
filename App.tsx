import React, { useState } from 'react';
import HomeScreen from './screens/HomeScreen';
import ImportScreen from './screens/ImportScreen';

type Screen = 'home' | 'import';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');

  if (screen === 'import') {
    return (
      <ImportScreen
        onImportSuccess={() => setScreen('home')}
        onBack={() => setScreen('home')}
      />
    );
  }

  return (
    <HomeScreen
      onGoImport={() => setScreen('import')}
    />
  );
}

import { BrowserRouter } from 'react-router';
import { MotionConfig } from 'motion/react';
import { AppShell } from './AppShell';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </MotionConfig>
  );
}

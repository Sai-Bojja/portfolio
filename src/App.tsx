import { useState } from 'react';
import { MainLayout } from './layout/MainLayout';
import { Navigation } from './components/layout/Navigation';
import { Pilot } from './components/Pilot/Pilot';
import { Canvas } from './components/Canvas/Canvas';
import { NeuralBackground } from './components/layout/NeuralBackground';
import { CursorFollower } from './components/ui/CursorFollower';
import { CRTOverlay } from './components/ui/CRTOverlay';
import { BootSequence } from './components/ui/BootSequence';

import type { ProjectId, PortfolioContext } from './types';
import { loadProfile, loadProjects } from './utils/contentLoader';

function App() {
  const [activeProject, setActiveProject] = useState<ProjectId>(null);
  const [currentContext, setCurrentContext] = useState<PortfolioContext>('home');
  const [isBooting, setIsBooting] = useState(true);

  // Load content
  const profile = loadProfile();
  const projects = loadProjects();

  return (
    <>
      <CursorFollower />
      <CRTOverlay />

      {isBooting && <BootSequence onComplete={() => setIsBooting(false)} />}

      {!isBooting && (
        <>
          <NeuralBackground />
          <MainLayout
            navigation={
              <Navigation
                currentContext={currentContext}
                onSelectContext={(ctx) => {
                  setCurrentContext(ctx);
                  if (ctx === 'projects') setActiveProject(null); // Reset to gallery view
                }}
              />
            }
            pilot={
              <Pilot
                activeProject={activeProject} // Pass activeProject for context-aware chat
                currentContext={currentContext}
                onSelectProject={setActiveProject}
                profile={profile}
                projects={projects}
              />
            }
            canvas={
              <Canvas
                activeProject={activeProject}
                currentContext={currentContext}
                onSelectProject={setActiveProject}
                onSelectContext={setCurrentContext}
                profile={profile}
                projects={projects}
              />
            }
          />

        </>
      )}
    </>
  );
}

export default App;

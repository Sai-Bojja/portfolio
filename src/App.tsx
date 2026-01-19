import { useState, useEffect } from 'react';
import { MainLayout } from './layout/MainLayout';
import { Navigation } from './components/layout/Navigation';
import { MobileHeader } from './components/layout/MobileHeader';
import { MobileNavBar } from './components/layout/MobileNavBar';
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
  const [isMobileChatOpen, setIsMobileChatOpen] = useState(false);
  const [hasNotification, setHasNotification] = useState(false);

  // Listen for agent-assist events to trigger notification pulse
  useEffect(() => {
    const handleAgentAssist = () => {
      if (!isMobileChatOpen) {
        setHasNotification(true);
      }
    };
    window.addEventListener('agent-assist', handleAgentAssist);
    return () => window.removeEventListener('agent-assist', handleAgentAssist);
  }, [isMobileChatOpen]);

  // Clear notification when chat is opened
  const toggleMobileChat = () => {
    if (!isMobileChatOpen) {
      setHasNotification(false);
    }
    setIsMobileChatOpen(prev => !prev);
  };

  // Unified context handler to ensure project view is cleared when navigating away
  const handleContextChange = (ctx: PortfolioContext) => {
    setCurrentContext(ctx);
    setActiveProject(null); // Always reset active project when changing context
  };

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
            isMobileChatOpen={isMobileChatOpen}
            onCloseMobileChat={() => setIsMobileChatOpen(false)}
            mobileHeader={<MobileHeader />}
            mobileNavBar={
              <MobileNavBar
                currentContext={currentContext}
                onSelectContext={handleContextChange}
                onToggleChat={toggleMobileChat}
                hasNotification={hasNotification}
              />
            }
            navigation={
              <Navigation
                currentContext={currentContext}
                onSelectContext={handleContextChange}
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
                onSelectContext={handleContextChange}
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

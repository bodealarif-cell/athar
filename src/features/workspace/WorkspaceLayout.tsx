import React, { useState } from 'react';
import { useStore } from '../../app/StoreProvider';
import { COPY } from '../../core/content/copy';
import { AtharLogo } from '../../assets/logo/AtharLogo';
import { GlassPanel } from '../../components/GlassPanel';
import { Button } from '../../components/Button';
import { Drawer } from '../../components/Drawer';
import { LibraryPanel } from '../library/LibraryPanel';
import { ChatView } from '../chat/ChatView';
import { SettingsModal } from '../settings/SettingsModal';

export const WorkspaceLayout: React.FC = () => {
  const { files, messages, clearChat } = useStore();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const activeCount = files.filter((f) => f.enabled && f.status === 'ready').length;

  return (
    <>
      <div className="athar-ambient" aria-hidden="true">
        <div className="athar-orb athar-orb--primary" />
        <div className="athar-orb athar-orb--secondary" />
        <div className="athar-orb athar-orb--whisper" />
      </div>

      <div className="athar-shell">
        <GlassPanel as="header" className="athar-topbar">
          <div className="athar-topbar__brand">
            <AtharLogo size={32} />
            <span className="athar-topbar__title">{COPY.brand.name}</span>
          </div>

          <div className="athar-topbar__actions">
            {messages.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearChat}>
                {COPY.actions.clearChat}
              </Button>
            )}

            <Button
              variant="secondary"
              size="sm"
              className="athar-desktop-only"
              onClick={() => setSidebarOpen((v) => !v)}
            >
              {COPY.nav.toggleLibrary} ({activeCount})
            </Button>

            <Button
              variant="secondary"
              size="sm"
              className="athar-mobile-only"
              onClick={() => setDrawerOpen(true)}
            >
              {COPY.nav.files} ({activeCount})
            </Button>

            <Button variant="secondary" size="sm" onClick={() => setSettingsOpen(true)}>
              {COPY.nav.settings}
            </Button>
          </div>
        </GlassPanel>

        <main className="athar-main">
          <GlassPanel
            as="aside"
            className={`athar-sidebar ${sidebarOpen ? '' : 'is-hidden'}`}
          >
            <LibraryPanel />
          </GlassPanel>

          <ChatView />
        </main>
      </div>

      <Drawer
        open={drawerOpen}
        ariaLabel={COPY.library.title}
        onClose={() => setDrawerOpen(false)}
      >
        <LibraryPanel onCloseDrawer={() => setDrawerOpen(false)} />
      </Drawer>

      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
};
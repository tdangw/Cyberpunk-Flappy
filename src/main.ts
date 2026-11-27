import './style.css';
import { Game } from './core/Game';
import { UIManager } from './ui/UIManager';

/**
 * Secure Application Entry Point
 * Wrapped in IIFE to prevent global scope pollution and console hacking
 */
(function () {
  function init() {
    const canvas = document.getElementById('game') as HTMLCanvasElement;

    if (!canvas) return;

    // Prevent context menu (right-click) globally to avoid accidental interruptions
    document.addEventListener('contextmenu', (e) => e.preventDefault());

    // Initialize game (Private instance)
    const game = new Game(canvas);

    // Initialize UI (Private instance)
    new UIManager(game);

    // Automatic Landscape & Fullscreen on first interaction (Mobile/Tablet UX only)
    const handleFirstInteraction = () => {
      // Check if it's a mobile device or tablet
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
      if (!isMobile) return;

      // 1. Request Fullscreen
      const doc = document.documentElement;
      const requestFS = doc.requestFullscreen || (doc as any).webkitRequestFullscreen || (doc as any).mozRequestFullScreen || (doc as any).msRequestFullscreen;

      if (requestFS) {
        requestFS.call(doc).catch(() => {
          console.warn('Fullscreen request failed');
        });
      }

      // 2. Lock Orientation to Landscape
      // Note: Supported on Android (Chrome/Firefox). On iOS, Safari doesn't support orientation lock API yet.
      if (screen.orientation && (screen.orientation as any).lock) {
        (screen.orientation as any).lock('landscape').catch(() => {
          console.warn('Orientation lock failed');
        });
      } else if ((screen as any).lockOrientation) {
        (screen as any).lockOrientation('landscape');
      }
    };

    window.addEventListener('click', handleFirstInteraction, { once: true });
    window.addEventListener('touchstart', handleFirstInteraction, { once: true });
  }

  // Start when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

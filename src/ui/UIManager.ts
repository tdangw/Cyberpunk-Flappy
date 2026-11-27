import type { Game } from '../core/Game';
import { SaveManager } from '../managers/SaveManager';
import { SkinManager } from '../managers/SkinManager';
import { AudioManager } from '../managers/AudioManager';
import { IconDrawer } from './IconDrawer';
import { AdManager } from '../managers/AdManager';
import type { IUIManager } from './IUIManager';
import { ShopScreen } from './screens/ShopScreen';
import { InventoryScreen } from './screens/InventoryScreen';
import { LeaderboardScreen } from './screens/LeaderboardScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { StartScreen } from './screens/StartScreen';
import { HUD } from './screens/HUD';

/**
 * Manages all UI interactions (modals, buttons, HUD, Tooltips).
 * Coordinates specialized screens.
 */
export class UIManager implements IUIManager {
    game: Game;
    saveManager: SaveManager;
    skinManager: SkinManager;
    audioManager: AudioManager;

    shopScreen: ShopScreen;
    inventoryScreen: InventoryScreen;
    leaderboardScreen: LeaderboardScreen;
    settingsScreen: SettingsScreen;
    startScreen: StartScreen;
    hud: HUD;

    private currentGameOverData: any = null;

    private confirmCallback: ((qty?: number) => void) | null = null;
    private tooltipEl: HTMLElement | null = null;
    private notifTimeout: any = null;
    private tooltipTimeout: any = null;
    private abortController = new AbortController();

    constructor(game: Game) {
        this.game = game;
        this.saveManager = SaveManager.getInstance();
        this.skinManager = SkinManager.getInstance();
        this.audioManager = AudioManager.getInstance();
        this.tooltipEl = document.getElementById('custom-tooltip');

        // Initialize Screens
        this.hud = new HUD(this); // HUD first as others might depend on it (e.g. splash)
        this.shopScreen = new ShopScreen(this);
        this.inventoryScreen = new InventoryScreen(this);
        this.leaderboardScreen = new LeaderboardScreen(this);
        this.settingsScreen = new SettingsScreen(this);
        this.startScreen = new StartScreen(this);

        this.init();
    }

    private init(): void {
        this.setupGlobalListeners();
        this.updateAllUI();
        this.hud.checkTampering();
    }

    updateAllUI(): void {
        this.hud.updateAllUI();
    }

    getSignal(): AbortSignal {
        return this.abortController.signal;
    }

    playClick(): void {
        this.audioManager.play('click');
    }

    private setupGlobalListeners(): void {
        const signal = this.abortController.signal;
        const bindAction = (id: string, callback: (e?: Event) => void) => {
            const el = document.getElementById(id);
            if (!el) return;
            el.addEventListener('click', (e) => { e.stopPropagation(); callback(e); }, { signal });
            el.addEventListener('touchstart', (e) => { e.preventDefault(); e.stopPropagation(); callback(e); }, { passive: false, signal });
        };

        bindAction('settings-btn', () => { this.playClick(); this.settingsScreen.show(); });
        bindAction('shop-btn', () => { this.playClick(); this.shopScreen.show(); });
        bindAction('backpack-btn', () => { this.playClick(); this.inventoryScreen.show(); });
        bindAction('leaderboard-btn', () => { this.playClick(); this.leaderboardScreen.show(); });

        document.querySelectorAll('.close-modal').forEach((btn) => {
            const handler = (e: Event) => {
                e.preventDefault();
                e.stopPropagation();
                this.playClick();
                this.closeActiveModals();
            };
            btn.addEventListener('click', handler, { signal });
            btn.addEventListener('touchstart', handler, { passive: false, signal });
        });

        document.querySelectorAll('.modal-panel').forEach(modal => {
            modal.addEventListener('mousedown', (e) => e.stopPropagation(), { signal });
            // ALLOW touchstart to bubble so scrolling actually works!
            modal.addEventListener('touchstart', () => {
                // We stop propagation only on mousedown (PC), but for touch (Mobile), 
                // we allow bubbling so the browser can detect vertical scrolling.
            }, { passive: true, signal });
        });

        // Tooltip hide on touch outside
        window.addEventListener('touchstart', (e) => {
            const target = e.target as HTMLElement;
            // Hide if not touching a trigger or the tooltip itself
            if (!target.closest('.skin-card, .mode-option, .boost-card, .map-option, .btn-icon, .shop-item, .inventory-item')) {
                this.hideTooltip();
            }
        }, { passive: true, signal });

        // Orientation
        // Orientation
        const handleOrientationChange = () => {
            const isLandscape = window.innerWidth > window.innerHeight;
            const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

            if (isTouch) {
                if (!isLandscape && document.fullscreenElement) {
                    // Portrait Mode -> Exit Fullscreen automatically to fix layout stretching
                    if (document.exitFullscreen) {
                        document.exitFullscreen().catch(() => { });
                    } else if ((document as any).webkitExitFullscreen) {
                        (document as any).webkitExitFullscreen();
                    }
                } else if (isLandscape && !document.fullscreenElement) {
                    // Landscape Mode -> Try to enter Fullscreen (may be blocked by browser policy without user gesture)
                    this.game.requestFullscreen();
                }
            }
        };
        window.addEventListener('resize', handleOrientationChange, { signal });
        window.addEventListener('orientationchange', handleOrientationChange, { signal });
        if (screen.orientation) {
            screen.orientation.addEventListener('change', handleOrientationChange, { signal } as any);
        }

        window.addEventListener('mousedown', (e) => this.closeOnClickOutside(e), { signal });
        window.addEventListener('touchstart', (e) => this.closeOnClickOutside(e), { passive: false, signal });

        this.setupConfirmListeners();

        // Retry & Continue Logic
        bindAction('restartBtn', (e) => {
            if (e) { e.preventDefault(); e.stopPropagation(); }
            this.playClick();
            this.hud.hideGameOver();
            this.startScreen.show();
            this.game.restart();
        });

        bindAction('continueEggBtn', () => {
            const cost = this.game.getPaidReviveCount() === 0 ? 15 : 25;
            if (this.saveManager.getEggs() >= cost) {
                this.playClick();
                this.saveManager.spendEggs(cost);
                this.updateAllUI();
                this.hud.hideContinueScreen();
                this.game.revive('paid');
            } else {
                this.showError('INSUFFICIENT EGGS');
                const btn = document.getElementById('continueEggBtn');
                btn?.classList.add('shake-error');
                setTimeout(() => btn?.classList.remove('shake-error'), 500);
            }
        });

        bindAction('continueAdBtn', async () => {
            this.playClick();
            const btn = document.getElementById('continueAdBtn');
            if (btn) {
                const originalContent = btn.innerHTML;
                btn.innerHTML = '<span>LOADING AD...</span>';
                btn.style.pointerEvents = 'none';

                const rewardEarned = await AdManager.getInstance().showRewardedAd();

                if (rewardEarned) {
                    this.hud.hideContinueScreen();
                    this.game.revive('ad');
                } else {
                    this.showError('AD FAILED TO LOAD');
                }

                btn.innerHTML = originalContent;
                btn.style.pointerEvents = 'auto';
            }
        });

        bindAction('noThanksBtn', () => {
            this.playClick();
            this.hud.hideContinueScreen();
            if (this.currentGameOverData) {
                this.hud.showGameOver(
                    this.currentGameOverData.score,
                    this.currentGameOverData.eggs,
                    this.currentGameOverData.isClassic,
                    this.currentGameOverData.bestDistance
                );
            }
        });

        bindAction('fullscreen-btn', () => { this.playClick(); this.toggleFullscreen(); });

        // Dash Button
        const dashBtn = document.getElementById('dash-btn');
        if (dashBtn) {
            const startDash = (e: Event) => {
                e.preventDefault();
                e.stopPropagation();
                this.game.getInputManager().triggerDashStart();
            };
            const stopDash = (e: Event) => {
                e.preventDefault();
                this.game.getInputManager().triggerDashEnd();
            };
            dashBtn.addEventListener('pointerdown', startDash, { signal });
            window.addEventListener('pointerup', stopDash, { signal });
        }

        bindAction('play-btn', () => {
            this.playClick();
            this.hud.hideSplashScreen();
            this.startScreen.show();
            this.game.onSplashPlay();
        });

        // Global Custom Events
        window.addEventListener('gameStarted', () => {
            this.hud.animateMapName();
            this.startScreen.hide();
            this.hud.hideSplashScreen();
        });

        window.addEventListener('gameOver', ((e: CustomEvent) => {
            this.hud.setMascotVisible(false);
            this.currentGameOverData = e.detail;

            // If eligible for continue, show continue screen first
            if (e.detail.canAdRevive || e.detail.canQuickRevive) {
                this.hud.showContinueScreen(e.detail.canAdRevive, e.detail.canQuickRevive, e.detail.cost);
            } else {
                // Otherwise straight to game over
                this.hud.showGameOver(
                    e.detail.score,
                    e.detail.eggs,
                    e.detail.isClassic,
                    e.detail.bestDistance
                );
            }
        }) as EventListener);

        window.addEventListener('updateUI', () => this.updateAllUI());
        window.addEventListener('showStartScreen', () => {
            this.hud.resetMapNameAnimation();
            this.hud.setMascotVisible(false); // Ensure hidden in Start Screen
        });

        window.addEventListener('openSettings', () => {
            const panel = document.getElementById('settings-panel');
            if (panel?.classList.contains('modal-active')) {
                this.playClick();
                this.closeActiveModals();
            } else {
                this.playClick();
                this.settingsScreen.show();
            }
        });

        window.addEventListener('phaseReward', ((e: CustomEvent) => {
            this.hud.showBonus(e.detail?.title, e.detail?.amount, e.detail?.special);
        }) as EventListener);
        window.addEventListener('fpsUpdate', ((e: CustomEvent) => {
            const el = document.getElementById('fps-display');
            if (el) el.textContent = `${e.detail} FPS`;
        }) as EventListener);

        window.addEventListener('startCountdown', ((e: CustomEvent) => {
            if (e.detail.onStart) e.detail.onStart();
            this.hud.runCountdown(e.detail.onComplete);
        }) as EventListener, { signal });

        window.addEventListener('securityAlert', () => this.hud.showSecurityAlert(), { signal });

        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'hidden') {
                if (this.game.getState() === 'PLAYING') {
                    this.game.pause();
                    this.settingsScreen.show();
                }
                this.audioManager.pauseAll();
            } else {
                this.audioManager.resumeAll();
            }
        }, { signal });
    }

    private setupConfirmListeners(): void {
        const signal = this.abortController.signal;
        document.getElementById('confirm-cancel')?.addEventListener('click', () => {
            this.playClick();
            document.getElementById('confirm-modal')?.classList.remove('modal-active');
        }, { signal });
        document.getElementById('confirm-ok')?.addEventListener('click', () => {
            this.playClick();
            const qtyInput = document.getElementById('confirm-qty-input') as HTMLInputElement;
            const qty = parseInt(qtyInput?.value || '1');
            if (this.confirmCallback) { (this.confirmCallback as any)(qty); this.confirmCallback = null; }
            document.getElementById('confirm-modal')?.classList.remove('modal-active');
        }, { signal });
    }

    showConfirm(title: string, msg: string, callback: (qty?: number) => void, showQty: boolean = false): void {
        const modal = document.getElementById('confirm-modal');
        const titleEl = document.getElementById('confirm-title');
        const msgEl = document.getElementById('confirm-msg');
        const qtyContainer = document.getElementById('confirm-qty-container');
        const qtyInput = document.getElementById('confirm-qty-input') as HTMLInputElement;

        if (!modal || !titleEl || !msgEl) return;

        titleEl.textContent = title;
        msgEl.textContent = msg;

        if (qtyContainer) qtyContainer.style.display = showQty ? 'block' : 'none';
        if (qtyInput) qtyInput.value = '1';

        this.confirmCallback = callback;
        modal.classList.add('modal-active');
    }

    showTooltip(text: string, x: number, y: number): void {
        if (!this.tooltipEl) return;

        // Auto-hide old timer
        if (this.tooltipTimeout) clearTimeout(this.tooltipTimeout);

        this.tooltipEl.textContent = text;
        this.tooltipEl.style.display = 'block';

        const rect = this.tooltipEl.getBoundingClientRect();
        let posX = x + 15;
        let posY = y + 15;

        // Mobile offset adjustment to avoid being under finger
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            if (y < window.innerHeight * 0.4) {
                posY = y + 45; // Show BELOW if touching elements at the top (like mode buttons)
            } else {
                posY = y - rect.height - 40; // Show ABOVE finger for other elements
            }
        }

        if (posX + rect.width > window.innerWidth) posX = x - rect.width - 15;
        if (posY + rect.height > window.innerHeight) posY = y - rect.height - 15;
        if (posY < 5) posY = y + 30; // Don't go off top

        this.tooltipEl.style.left = `${posX}px`;
        this.tooltipEl.style.top = `${posY}px`;

        // Auto-hide on mobile after 2.5 seconds
        if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
            this.tooltipTimeout = setTimeout(() => this.hideTooltip(), 2500);
        }
    }

    hideTooltip(): void {
        if (this.tooltipTimeout) clearTimeout(this.tooltipTimeout);
        if (this.tooltipEl) this.tooltipEl.style.display = 'none';
    }

    showCentralNotification(msg: string, type: 'success' | 'error' = 'success'): void {
        const popup = document.getElementById('notification-popup');
        const icon = document.getElementById('notif-icon');
        const txt = document.getElementById('notif-message');

        if (!popup || !icon || !txt) return;

        popup.className = `notification-popup show ${type}`;
        icon.innerHTML = `<img src="${IconDrawer.getSimpleIcon(type)}" alt="${type}">`;
        txt.textContent = msg;

        if (this.notifTimeout) clearTimeout(this.notifTimeout);
        this.notifTimeout = setTimeout(() => {
            popup.classList.remove('show');
        }, 1500);

        if (type === 'success') this.audioManager.play('buy_success');
        else this.audioManager.play('buy_fail');
    }

    showError(msg: string): void {
        this.showCentralNotification(msg, 'error');
    }

    closeActiveModals(onFinalComplete?: () => void): void {
        const activeModals = document.querySelectorAll('.modal-panel.modal-active');
        if (activeModals.length === 0) {
            if (onFinalComplete) onFinalComplete();
            return;
        }

        activeModals.forEach(m => m.classList.remove('modal-active'));

        if (this.game.getState() === 'PAUSED') {
            this.game.resumeWithCountdown(onFinalComplete);
        } else {
            if (onFinalComplete) onFinalComplete();
        }
    }

    private closeOnClickOutside(e: Event): void {
        const target = e.target as HTMLElement;
        const activeModal = document.querySelector('.modal-panel.modal-active');
        if (activeModal && !target.closest('.modal-panel') && !target.closest('.btn-icon')) {
            this.closeActiveModals();
        }
    }

    private toggleFullscreen(): void {
        const doc = document as any;
        if (!doc.fullscreenElement && !doc.webkitFullscreenElement) {
            this.game.requestFullscreen();
        } else {
            const exit = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;
            if (exit) exit.call(doc);
        }
    }

    destroy(): void {
        this.abortController.abort();
        if (this.notifTimeout) clearTimeout(this.notifTimeout);
        if (this.tooltipTimeout) clearTimeout(this.tooltipTimeout);
        this.hud.destroy();
        if ((this.shopScreen as any).destroy) (this.shopScreen as any).destroy();
        if ((this.inventoryScreen as any).destroy) (this.inventoryScreen as any).destroy();
        if ((this.leaderboardScreen as any).destroy) (this.leaderboardScreen as any).destroy();
        if ((this.settingsScreen as any).destroy) (this.settingsScreen as any).destroy();
        if ((this.startScreen as any).destroy) (this.startScreen as any).destroy();
    }
}

import type { IUIManager } from '../IUIManager';
import { BOOSTS, type BoostDefinition } from '../../config/boosts';
import { BUNDLES } from '../../config/bundles';
import { IconDrawer } from '../IconDrawer';
import type { BundleDefinition } from '../../types';

export class ShopScreen {
    private ui: IUIManager;
    private currentTab: 'skins' | 'boosts' | 'bundles' = 'skins';
    private currentPage: number = 1;
    private readonly itemsPerPage: number = 20;

    constructor(ui: IUIManager) {
        this.ui = ui;
        this.setupEventListeners();
    }

    private setupEventListeners(): void {
        const panel = document.getElementById('shop-panel');
        if (panel) {
            panel.querySelectorAll('.shop-tab').forEach((tab) => {
                const handler = (e: Event) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.ui.playClick();
                    panel.querySelectorAll('.shop-tab').forEach(t => t.classList.remove('active'));
                    (e.target as HTMLElement).classList.add('active');
                    this.currentTab = (e.target as HTMLElement).getAttribute('data-tab') as any;
                    this.currentPage = 1;
                    this.renderShopGrid();
                };
                const signal = this.ui.getSignal();
                tab.addEventListener('click', handler, { signal });
                tab.addEventListener('touchstart', handler, { passive: false, signal });
            });
        }
    }

    show(): void {
        this.ui.game.pause();
        this.renderShopGrid();
        this.updateShopBalance();
        this.updateSkinsOwnedCount();
        document.getElementById('shop-panel')?.classList.add('modal-active');
    }

    renderShopGrid(): void {
        const gridEl = document.getElementById('shop-grid');
        const paginationEl = document.getElementById('shop-pagination');
        if (!gridEl || !paginationEl) return;

        const msgEl = document.getElementById('shop-msg');
        if (msgEl) msgEl.textContent = '';

        if (this.currentTab === 'skins') {
            const allSkins = this.ui.skinManager.getAllSkins();
            this.renderSkinGrid(allSkins, gridEl);
            this.renderPagination(allSkins.length, paginationEl);
        } else if (this.currentTab === 'bundles') {
            this.renderBundleGrid(BUNDLES, gridEl);
            this.renderPagination(BUNDLES.length, paginationEl);
        } else {
            const buyableBoosts = BOOSTS.filter(b => b.id !== 'energy_default');
            this.renderBoostGrid(buyableBoosts, gridEl);
            this.renderPagination(buyableBoosts.length, paginationEl);
        }

        this.updateShopBalance();
        this.updateSkinsOwnedCount();
    }

    updateShopBalance(): void {
        const eggContainer = document.getElementById('shop-egg-container');
        const featherContainer = document.getElementById('shop-feather-container');
        const divider = document.getElementById('shop-feather-divider');

        const bal = document.getElementById('shop-balance');
        const featherBal = document.getElementById('shop-feather-balance');

        if (bal) bal.textContent = this.ui.saveManager.getEggs().toString();
        if (featherBal) featherBal.textContent = this.ui.saveManager.getFeathers().toString();

        if (this.currentTab === 'boosts') {
            if (eggContainer) eggContainer.style.display = 'inline';
            if (divider) divider.style.display = 'none';
            if (featherContainer) featherContainer.style.display = 'none';
            if (document.getElementById('shop-skins-count')) document.getElementById('shop-skins-count')!.style.display = 'none';
        } else {
            if (eggContainer) eggContainer.style.display = 'none';
            if (divider) divider.style.display = 'none';
            if (featherContainer) featherContainer.style.display = 'inline';
            if (document.getElementById('shop-skins-count')) document.getElementById('shop-skins-count')!.style.display = 'block';
        }
    }

    updateSkinsOwnedCount(): void {
        const owned = this.ui.saveManager.getOwnedSkins().length;
        const total = this.ui.skinManager.getAllSkins().length;
        const ownedEl = document.getElementById('owned-skins-count');
        const totalEl = document.getElementById('total-skins-count');
        if (ownedEl) ownedEl.textContent = owned.toString();
        if (totalEl) totalEl.textContent = total.toString();
    }

    private renderSkinGrid(skins: any[], gridEl: HTMLElement): void {
        gridEl.innerHTML = '';
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const pageItems = skins.slice(start, start + this.itemsPerPage);

        pageItems.forEach(skin => {
            const card = document.createElement('div');
            const isLimited = skin.id.includes('limited');
            const isOwned = this.ui.saveManager.getOwnedSkins().includes(skin.id);

            card.className = `skin-card ${isLimited ? 'limited' : ''} ${isOwned ? 'owned-skin' : ''}`;

            const signal = this.ui.getSignal();
            card.addEventListener('mouseenter', (e) => this.ui.showTooltip(skin.description, e.clientX, e.clientY), { signal });
            card.addEventListener('mouseleave', () => this.ui.hideTooltip(), { signal });

            card.innerHTML = `
                <div class="card-preview-box">
                    <div id="card-preview-${skin.id}"></div>
                </div>
                <div class="card-name">${skin.name}</div>
                <button class="shop-card-btn ${isOwned ? 'owned' : 'buy'}" style="width: 100%" ${isOwned ? 'disabled' : ''}>
                    ${isOwned ? 'OWNED' : skin.price}
                </button>
            `;

            if (!isOwned) {
                card.querySelector('.shop-card-btn')?.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.ui.playClick();
                    this.handleSkinAction(skin.id, skin.name, skin.price);
                }, { signal });
            }

            gridEl.appendChild(card);
            const previewBox = card.querySelector(`#card-preview-${skin.id}`);
            if (previewBox) previewBox.appendChild(this.ui.skinManager.drawPreview(skin.id));
        });
    }

    private renderBoostGrid(boosts: BoostDefinition[], gridEl: HTMLElement): void {
        gridEl.innerHTML = '';
        const equippedId = this.ui.saveManager.getEquippedBoostId();
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const pageItems = boosts.slice(start, start + this.itemsPerPage);

        pageItems.forEach(boost => {
            const isEquipped = equippedId === boost.id;
            const card = document.createElement('div');
            card.className = `skin-card ${isEquipped ? 'equipped' : ''}`;

            card.innerHTML = `
                <div class="card-preview-box" style="position: relative; flex-direction: column;">
                    <img src="${IconDrawer.getEnergyIcon(boost.id, 100)}" alt="icon" style="width: 70px; height: 70px; object-fit: contain;">
                    <div style="font-size: 0.58rem; color: #888; text-transform: uppercase; margin-top: 2px;">${boost.capacity}m Capacity</div>
                </div>
                <div class="card-name">${boost.name}</div>
                <button class="shop-card-btn buy" style="width: 100%">${boost.price}</button>
            `;

            const signal = this.ui.getSignal();
            card.addEventListener('mouseenter', (e) => this.ui.showTooltip(boost.description, e.clientX, e.clientY), { signal });
            card.addEventListener('mouseleave', () => this.ui.hideTooltip(), { signal });

            card.querySelector('.buy')?.addEventListener('click', (e) => {
                e.stopPropagation();
                this.ui.playClick();
                this.handleBoostBuy(boost);
            }, { signal });

            gridEl.appendChild(card);
        });
    }

    private renderPagination(totalItems: number, container: HTMLElement): void {
        const totalPages = Math.ceil(totalItems / this.itemsPerPage);
        container.innerHTML = '';
        if (totalPages <= 1) return;

        const createBtn = (label: string | number, page: number, isActive = false, isDisabled = false) => {
            const btn = document.createElement('button');
            btn.className = `page-btn ${isActive ? 'active' : ''}`;
            btn.innerHTML = label.toString();
            btn.disabled = isDisabled;
            if (!isDisabled && !isActive) {
                btn.addEventListener('click', () => {
                    this.ui.playClick();
                    this.currentPage = page;
                    this.renderShopGrid();
                }, { signal: this.ui.getSignal() });
            }
            return btn;
        };

        container.appendChild(createBtn('<', this.currentPage - 1, false, this.currentPage === 1));
        for (let i = 1; i <= totalPages; i++) {
            container.appendChild(createBtn(i, i, i === this.currentPage));
        }
        container.appendChild(createBtn('>', this.currentPage + 1, false, this.currentPage === totalPages));
    }

    private renderBundleGrid(bundles: BundleDefinition[], gridEl: HTMLElement): void {
        gridEl.innerHTML = '';
        const start = (this.currentPage - 1) * this.itemsPerPage;
        const pageItems = bundles.slice(start, start + this.itemsPerPage);

        const ownedSkins = this.ui.saveManager.getOwnedSkins();

        pageItems.forEach(bundle => {
            const card = document.createElement('div');
            // Check if all skins in bundle are already owned
            const ownAll = bundle.skinIds.every(id => ownedSkins.includes(id));

            card.className = `skin-card bundle-card ${ownAll ? 'owned-skin' : ''}`;

            const signal = this.ui.getSignal();
            card.addEventListener('mouseenter', (e) => this.ui.showTooltip(bundle.description, e.clientX, e.clientY), { signal });
            card.addEventListener('mouseleave', () => this.ui.hideTooltip(), { signal });

            const previewIconId = bundle.skinIds[0]; // Just use the first one for preview

            card.innerHTML = `
                <div class="card-preview-box" style="position: relative; flex-direction: column;">
                    <div id="bundle-preview-${bundle.id}"></div>
                    <div style="font-size: 0.5rem; color: #ffaa00; margin-top: 5px; font-weight: 800;">5 COLORS SET</div>
                </div>
                <div class="card-name">${bundle.name}</div>
                <div style="font-size: 0.6rem; color: var(--neon-red); text-decoration: line-through; margin-top: -5px;">${Math.round(bundle.price / 0.8)}</div>
                <button class="shop-card-btn ${ownAll ? 'owned' : 'buy'}" style="width: 100%" ${ownAll ? 'disabled' : ''}>
                    ${ownAll ? 'OWNED' : bundle.price}
                </button>
            `;

            if (!ownAll) {
                card.querySelector('.shop-card-btn')?.addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.ui.playClick();
                    this.handleBundleAction(bundle);
                }, { signal });
            }

            gridEl.appendChild(card);
            const previewBox = card.querySelector(`#bundle-preview-${bundle.id}`);
            if (previewBox) previewBox.appendChild(this.ui.skinManager.drawPreview(previewIconId));
        });
    }

    private handleBundleAction(bundle: BundleDefinition): void {
        this.ui.showConfirm(`PURCHASE BUNDLE: ${bundle.name}`, `Spend ${bundle.price} feathers to unlock all 5 colors?`, () => {
            if (this.ui.saveManager.spendFeathers(bundle.price)) {
                bundle.skinIds.forEach(id => {
                    if (!this.ui.saveManager.getOwnedSkins().includes(id)) {
                        this.ui.saveManager.unlockSkin(id);
                    }
                });
                this.renderShopGrid();
                this.ui.updateAllUI();
                this.ui.showCentralNotification(`BUNDLE UNLOCKED!`, 'success');
            } else {
                this.ui.showCentralNotification('INSUFFICIENT FEATHERS', 'error');
            }
        });
    }

    private handleSkinAction(id: string, name: string, price: number): void {
        const owned = this.ui.saveManager.getOwnedSkins();
        if (owned.includes(id)) return;

        this.ui.showConfirm(`PURCHASE: ${name}`, `Spend ${price} feathers to unlock this skin?`, () => {
            if (this.ui.saveManager.spendFeathers(price)) {
                this.ui.saveManager.unlockSkin(id);
                this.renderShopGrid();
                this.ui.updateAllUI();
                this.ui.showCentralNotification(`${name.toUpperCase()} UNLOCKED!`, 'success');
            } else {
                this.ui.showCentralNotification('INSUFFICIENT FEATHERS', 'error');
            }
        });
    }

    private handleBoostBuy(boost: BoostDefinition): void {
        this.ui.showConfirm(`PURCHASE: ${boost.name}`, `Select quantity to buy for ${boost.name}:`, (qty) => {
            const quantity = qty || 1;
            const total = boost.price * quantity;

            if (this.ui.saveManager.spendEggs(total)) {
                this.ui.saveManager.addBoostToInventory(boost.id, quantity);
                this.renderShopGrid();
                this.ui.updateAllUI();
                this.ui.showCentralNotification(`${boost.name} x${quantity} PURCHASED!`, 'success');
            } else {
                this.ui.showCentralNotification('INSUFFICIENT EGGS', 'error');
            }
        }, true);
    }
}

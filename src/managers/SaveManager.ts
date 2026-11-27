import type { PlayerData } from '../types';

/**
 * Manages game saving and player data persistence
 */
export class SaveManager {
    private static instance: SaveManager;
    private storageKey = 'flappy_cyber_data';
    private backupKey = 'flappy_cyber_data_bak';
    private data: PlayerData;
    private wasTampered: boolean = false;

    private constructor() {
        this.data = this.load();

        this.save();
    }

    static getInstance(): SaveManager {
        if (!SaveManager.instance) {
            SaveManager.instance = new SaveManager();
        }
        return SaveManager.instance;
    }

    private load(): PlayerData {
        const saved = localStorage.getItem(this.storageKey);
        const backup = localStorage.getItem(this.backupKey);
        let content: PlayerData | null = null;

        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                if (this.verifySignature(parsed)) {
                    content = parsed.content;
                } else {
                    this.wasTampered = true;
                    window.dispatchEvent(new CustomEvent('securityAlert'));
                    if (backup) {
                        const parsedBak = JSON.parse(backup);
                        if (this.verifySignature(parsedBak)) content = parsedBak.content;
                    }
                }
            } catch (e) { /* ignore */ }
        }
        if (!content) content = this.getDefaultData();

        return content;
    }

    public isTampered(): boolean { return this.wasTampered; }

    private getDefaultData(): PlayerData {
        return {
            eggs: 0,
            feathers: 0,
            ownedSkins: ['sphere-0'],
            equippedSkin: 'sphere-0',
            highScore: 0,
            equippedBoostId: 'energy_default',
            boostRemainingMeters: 10,
            inventoryBoosts: {},
            maxDistance: 0,
            mapHighScores: {},
            mapMaxDistances: {},
            mapTotalEggs: {}
        };
    }

    public resetData(): void {
        this.data = this.getDefaultData();
        this.save();
        localStorage.removeItem(this.backupKey);
    }

    private generateSignature(data: PlayerData): string {
        const str = JSON.stringify(data);
        const salt = 'cyber_salt_99';
        let hash = 0;
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i);
            hash |= 0;
        }
        for (let i = 0; i < salt.length; i++) {
            hash = ((hash << 5) - hash) + salt.charCodeAt(i);
            hash |= 0;
        }
        return hash.toString(16);
    }

    private verifySignature(savedObj: any): boolean {
        if (!savedObj || !savedObj.content || !savedObj.sig) return false;
        return this.generateSignature(savedObj.content) === savedObj.sig;
    }

    public save(): void {
        const wrapped = {
            content: this.data,
            sig: this.generateSignature(this.data)
        };
        const serialized = JSON.stringify(wrapped);
        localStorage.setItem(this.storageKey, serialized);
        // Also update backup with this known-good state
        localStorage.setItem(this.backupKey, serialized);
    }

    public getEggs(): number { return this.data.eggs; }
    public getFeathers(): number { return this.data.feathers || 0; }

    public addEggs(amount: number): void { this.data.eggs += amount; this.save(); }
    public addFeathers(amount: number): void {
        this.data.feathers = (this.data.feathers || 0) + amount;
        this.save();
    }

    public spendEggs(amount: number): boolean {
        if (this.data.eggs >= amount) {
            this.data.eggs -= amount;
            this.save();
            return true;
        }
        return false;
    }

    public spendFeathers(amount: number): boolean {
        if ((this.data.feathers || 0) >= amount) {
            this.data.feathers = (this.data.feathers || 0) - amount;
            this.save();
            return true;
        }
        return false;
    }

    public getHighScore(isClassic: boolean = false): number {
        return isClassic ? (this.data.classicHighScore || 0) : (this.data.highScore || 0);
    }

    public updateHighScore(score: number, isClassic: boolean = false): boolean {
        if (isClassic) {
            if (score > (this.data.classicHighScore || 0)) {
                this.data.classicHighScore = score;
                this.save();
                return true;
            }
        } else {
            if (score > (this.data.highScore || 0)) {
                this.data.highScore = score;
                this.save();
                return true;
            }
        }
        return false;
    }

    public getMapHighScore(mapId: string): number {
        return this.data.mapHighScores?.[mapId] || 0;
    }

    public updateMapHighScore(mapId: string, score: number): boolean {
        if (!this.data.mapHighScores) this.data.mapHighScores = {};

        const current = this.data.mapHighScores[mapId] || 0;
        if (score > current) {
            this.data.mapHighScores[mapId] = score;
            // Also update global high score if better
            if (score > (this.data.highScore || 0)) {
                this.data.highScore = score;
            }
            this.save();
            return true;
        }
        return false;
    }

    public getMapMaxDistance(mapId: string): number {
        return this.data.mapMaxDistances?.[mapId] || 0;
    }

    public updateMapMaxDistance(mapId: string, distance: number): boolean {
        if (!this.data.mapMaxDistances) this.data.mapMaxDistances = {};
        const current = this.data.mapMaxDistances[mapId] || 0;
        if (distance > current) {
            this.data.mapMaxDistances[mapId] = Math.floor(distance);
            this.save();
            return true;
        }
        return false;
    }

    public getMapTotalEggs(mapId: string): number {
        return this.data.mapTotalEggs?.[mapId] || 0;
    }

    public addMapEggs(mapId: string, amount: number): void {
        if (!this.data.mapTotalEggs) this.data.mapTotalEggs = {};
        this.data.mapTotalEggs[mapId] = (this.data.mapTotalEggs[mapId] || 0) + amount;
        this.save();
    }

    public getMaxDistance(): number { return this.data.maxDistance || 0; }
    public updateMaxDistance(distance: number): boolean {
        if (distance > (this.data.maxDistance || 0)) {
            this.data.maxDistance = Math.floor(distance);
            this.save();
            return true;
        }
        return false;
    }

    public getOwnedSkins(): string[] { return this.data.ownedSkins; }
    public unlockSkin(id: string): void {
        if (!this.data.ownedSkins.includes(id)) {
            this.data.ownedSkins.push(id);
            this.save();
        }
    }

    public getEquippedSkin(): string { return this.data.equippedSkin; }
    public equipSkin(id: string): void {
        this.data.equippedSkin = id;
        this.save();
    }

    public getEquippedBoostId(): string {
        return this.data.equippedBoostId || 'energy_default';
    }

    public setEquippedBoost(id: string, capacity: number): void {
        this.data.equippedBoostId = id;
        this.data.boostRemainingMeters = capacity;
        this.save();
    }

    public getBoostRemaining(): number {
        return this.data.boostRemainingMeters || 0;
    }

    public updateBoostRemaining(meters: number): void {
        this.data.boostRemainingMeters = meters;
        this.save();
    }

    public addBoostToInventory(id: string, count: number = 1): void {
        if (!this.data.inventoryBoosts) this.data.inventoryBoosts = {};
        this.data.inventoryBoosts[id] = (this.data.inventoryBoosts[id] || 0) + count;
        this.save();
    }

    public getBoostCount(id: string): number {
        return this.data.inventoryBoosts?.[id] || 0;
    }

    public useBoostFromInventory(id: string): boolean {
        if (!this.data.inventoryBoosts || !this.data.inventoryBoosts[id]) return false;
        this.data.inventoryBoosts[id]--;
        if (this.data.inventoryBoosts[id] <= 0) delete this.data.inventoryBoosts[id];
        this.save();
        return true;
    }
}

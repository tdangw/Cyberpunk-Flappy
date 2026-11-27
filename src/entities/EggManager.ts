import type { Egg, Pipe, GameConfig } from '../types';
import { CANVAS } from '../config/constants';
import { IconDrawer } from '../ui/IconDrawer';

export class EggManager {
    private pool: Egg[] = [];
    private activeEggs: Egg[] = [];
    private config: GameConfig;
    private distanceSinceLastAirSpawn: number = 0;
    private nextAirSpawnDist: number = 2000;

    constructor(config: GameConfig) {
        this.config = config;
    }

    reset(): void {
        while (this.activeEggs.length > 0) {
            this.pool.push(this.activeEggs.pop()!);
        }
    }

    setConfig(config: GameConfig): void {
        this.config = config;
    }

    public spawn(x: number, y: number, isBag: boolean = false, bagLevel: number = 1, bagValue: number = 0, isFeather: boolean = false): void {
        let egg = this.pool.pop();
        if (!egg) {
            egg = { x: 0, y: 0, r: 12, collected: false, wobble: 0 };
        }
        egg.x = x;
        egg.y = y;
        egg.r = isBag ? 18 : 12; // slightly larger hit box for bag
        egg.collected = false;
        egg.wobble = Math.random() * Math.PI * 2;
        egg.isBag = isBag;
        egg.bagLevel = bagLevel;
        egg.bagValue = bagValue;
        egg.isFeather = isFeather;
        this.activeEggs.push(egg);
    }

    /**
     * Spawns a series of eggs in various patterns (straight, diagonal, wave)
     */
    public spawnTrail(startX: number, startY: number, count: number = 5): void {
        const spacingX = 45;
        const spacingY = 30;
        const amplitudeY = 40;
        const frequency = 0.8;

        // Choose a pattern type: 0: horizontal, 1: diagonal up, 2: diagonal down, 3: wave
        const patternType = Math.floor(Math.random() * 4);
        // For wave: 1 for down (starts by dipping), -1 for up (starts by rising)
        const waveDirection = Math.random() < 0.5 ? 1 : -1;

        // ĐIỀU CHỈNH: Tỷ lệ biến toàn bộ nốt trong chuỗi (Trail) thành Lông Vũ thay vì Egg (Mặc định 0.1 = 10%)
        const isFeatherTrail = Math.random() < 0.1;

        for (let i = 0; i < count; i++) {
            const tx = startX + i * spacingX;
            let ty = startY;

            switch (patternType) {
                case 0: // Horizontal
                    ty = startY;
                    break;
                case 1: // Diagonal Up
                    ty = startY - i * spacingY;
                    break;
                case 2: // Diagonal Down
                    ty = startY + i * spacingY;
                    break;
                case 3: // Wave
                    ty = startY + Math.sin(i * frequency) * amplitudeY * waveDirection;
                    break;
            }

            // Ensure Y is within reasonable game bounds (not clipping out of floor/ceiling)
            ty = Math.max(100, Math.min(600, ty));
            this.spawn(tx, ty, false, 1, 0, isFeatherTrail);
        }
    }


    update(speed: number, dtRatio: number, pipes: Pipe[], spawnEnabled: boolean): void {
        let writeIdx = 0;

        for (let i = 0; i < this.activeEggs.length; i++) {
            const e = this.activeEggs[i];
            e.x -= speed * dtRatio;
            e.wobble += 0.03 * dtRatio;

            // Simple Pipe Intersection removal
            let invalid = false;
            for (const p of pipes) {
                if (p.x > e.x + 50) continue; // Pipe is ahead
                if (p.x + p.w < e.x - 50) continue; // Pipe is behind

                const horizontalOverlap = e.x + e.r > p.x - 5 && e.x - e.r < p.x + p.w + 5;
                if (horizontalOverlap) {
                    const inGap = e.y - e.r > p.top + 5 && e.y + e.r < p.top + this.config.pipeGap - 5;
                    if (!inGap) {
                        invalid = true;
                        break;
                    }
                }
            }

            if (e.collected || invalid || e.x + e.r < 0) {
                // Return to pool
                this.pool.push(e);
            } else {
                // Keep active
                if (writeIdx !== i) {
                    this.activeEggs[writeIdx] = e;
                }
                writeIdx++;
            }
        }

        while (this.activeEggs.length > writeIdx) {
            this.activeEggs.pop();
        }

        // --- DISTANCE-BASED AIR SPAWN ---
        if (spawnEnabled) {
            const frameDist = speed * dtRatio;
            this.distanceSinceLastAirSpawn += frameDist;

            if (this.distanceSinceLastAirSpawn >= this.nextAirSpawnDist) {
                let maxX = 0;
                for (const p of pipes) { if (p.x > maxX) maxX = p.x; }
                const spawnX = Math.max(CANVAS.WIDTH + 100, maxX + 200);

                // ĐIỀU CHỈNH: Tỷ lệ rải vật phẩm dưới dạng chuỗi (Trail) (Mặc định 0.15 = 15%). 85% còn lại sẽ là Túi (Bag).
                if (Math.random() < 0.15) {
                    const randomCount = Math.floor(Math.random() * 4) + 2; // 2 to 5
                    this.spawnTrail(spawnX, 150 + Math.random() * 400, randomCount);
                } else {
                    // ĐIỀU CHỈNH: Khi rải Túi (Level 1), random số lượng Egg bên trong từ 2 ~ 10.
                    const bagValue = Math.floor(Math.random() * 9) + 2;
                    this.spawn(spawnX, 150 + Math.random() * 400, true, 1, bagValue);
                }

                this.distanceSinceLastAirSpawn = 0;
                // ĐIỀU CHỈNH: Khoảng cách giữa các lần nhả vật phẩm ngẫu nhiên trên không (2000 đến 4500 pixels, khoảng 40~90 điểm)
                this.nextAirSpawnDist = 2000 + Math.random() * 2500;
            }
        }
    }

    draw(ctx: CanvasRenderingContext2D): void {
        if (this.activeEggs.length === 0) return;

        // Optimized for Mobile: Use pre-rendered canvas from IconDrawer
        const eggSize = 32; // Fixed render size for game entities
        const eggImg = IconDrawer.getEggCanvas(eggSize);
        const featherImg = IconDrawer.getFeatherCanvas(eggSize);

        for (const e of this.activeEggs) {
            let img: CanvasImageSource;
            let drawSize = eggSize;

            if (e.isBag) {
                drawSize = 44; // Bags look slightly bigger
                img = IconDrawer.getEggBagCanvas(drawSize, e.bagLevel || 1);
            } else if (e.isFeather) {
                img = featherImg;
            } else {
                img = eggImg;
            }

            // No scaling animation as requested, use fixed dimensions
            ctx.drawImage(
                img,
                e.x - drawSize / 2,
                e.y - drawSize / 2,
                drawSize,
                drawSize
            );
        }
    }

    getEggs(): Egg[] { return this.activeEggs; }
}

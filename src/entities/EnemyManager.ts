/**
 * ENEMIES: 
 * - Shroomy: Fast (1.5), 6 colors, 3 scales (0.7-1.45), Squashes.
 * - Shell: Slow (0.4), 6 colors, 3 scales (0.7-1.3), Bounces off.
 * - Dart Bullet: Very Fast, 2 color themes (Classic/Neon), 1.25 scale.
 */

import type { GroundEnemy } from '../types';
import { CANVAS, COLORS } from '../config/constants';

// --- CONFIGURATION SYSTEM FOR EASY EXPANSION ---
const ENEMY_PROPS: Record<string, {
    baseSpeeds: number[],    // [Normal, Special]
    scales: number[],        // [Small, Large]
    colors: string[]
}> = {
    'shroomy': {
        baseSpeeds: [1.5, 0.3], // Fast (80%) / Slow (20%)
        scales: [0.7, 1.45],
        colors: ['#8b4513', '#4682b4', '#a52a2a', '#2e8b57', '#6a5acd', '#2f4f4f']
    },
    'shell': {
        baseSpeeds: [0.15, 0.6], // Slow (80%) / Fast (20%)
        scales: [0.7, 1.3],
        colors: ['#ffa07a', '#00ced1', '#32cd32', '#ff69b4', '#ffd700', '#9370db']
    }
};

export class EnemyManager {
    private pool: GroundEnemy[] = [];
    private activeEnemies: GroundEnemy[] = [];

    constructor() { }

    reset(): void {
        while (this.activeEnemies.length > 0) {
            this.pool.push(this.activeEnemies.pop()!);
        }
    }

    spawnDartBullet(x: number, y: number, variant: string = 'Classic-Blue'): void {
        let e = this.pool.pop();
        if (!e) e = { type: 'dart_bullet', x, y, w: 50, h: 35, scaleX: 1.25, scaleY: 1.25, color: '#000', crawlingSpeed: 0, animFrame: 0, dead: false, variant };

        e.type = 'dart_bullet';
        e.variant = variant; e.x = x; e.y = y; e.w = 50; e.h = 35;
        e.scaleX = 1.25; e.scaleY = 1.25; e.dead = false;
        e.animFrame = 0; e.crawlingSpeed = 0;
        (e as any).dying = false; (e as any).isSquashed = false;
        (e as any).vy = 0; (e as any).rotation = 0;
        this.activeEnemies.push(e);
    }

    spawnGroundEnemy(x: number): void {
        const types = Object.keys(ENEMY_PROPS) as ('shroomy' | 'shell')[];
        const type = types[Math.floor(Math.random() * types.length)];
        const cfg = ENEMY_PROPS[type];

        const sizeRand = Math.random();
        let sx = 1;
        if (sizeRand < 0.33) sx = cfg.scales[0];
        else if (sizeRand < 0.66) sx = cfg.scales[1];

        const color = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
        const isSpecial = Math.random() < 0.2;
        const baseSpeed = isSpecial ? cfg.baseSpeeds[1] : cfg.baseSpeeds[0];

        let e = this.pool.pop();
        if (!e) e = { type, x, y: 0, w: 40, h: 40, scaleX: sx, scaleY: sx, color, crawlingSpeed: 0, animFrame: 0, dead: false, variant: 'Basic-v1' };

        e.type = type;
        e.x = x;
        e.w = 40 * sx; e.h = 40 * sx;
        e.y = CANVAS.HEIGHT - CANVAS.GROUND_HEIGHT - e.h;
        e.scaleX = sx; e.scaleY = sx;
        e.color = color;
        e.crawlingSpeed = baseSpeed * (sizeRand < 0.33 ? 1.2 : 1.0);
        e.animFrame = Math.random() * Math.PI * 2;
        e.dead = false; e.variant = 'Basic-v1';
        (e as any).dying = false; (e as any).isSquashed = false;
        (e as any).vy = 0; (e as any).rotation = 0;

        this.activeEnemies.push(e);
    }

    spawnFallingEnemy(x: number, pipeTop: number): void {
        const type = Math.random() > 0.5 ? 'shroomy' : 'shell';
        let e = this.pool.pop();
        if (!e) e = { type, x, y: 0, w: 35, h: 35, scaleX: 0.9, scaleY: 0.9, color: COLORS.NEON_PINK, crawlingSpeed: 1, animFrame: 0, dead: false, variant: 'Aerial-v1' };

        e.type = type; e.x = x + 20; e.y = pipeTop - 35;
        (e as any).vy = 2; e.w = 35; e.h = 35; e.scaleX = 0.9; e.scaleY = 0.9;
        e.color = COLORS.NEON_PINK; e.crawlingSpeed = 1; e.animFrame = 0;
        e.dead = false; e.variant = 'Aerial-v1';
        (e as any).dying = false; (e as any).isSquashed = false;
        this.activeEnemies.push(e);
    }

    update(speed: number, dtRatio: number): void {
        let writeIdx = 0;
        for (let i = 0; i < this.activeEnemies.length; i++) {
            const e = this.activeEnemies[i];
            if ((e as any).dying || (e as any).isSquashed) {
                if (e.type === 'dart_bullet' || (e as any).vy !== 0 || !(e as any).isSquashed) {
                    e.x -= speed * dtRatio;
                    e.y += ((e as any).vy || 5) * dtRatio;
                    (e as any).vy = ((e as any).vy || 5) + 0.5 * dtRatio;
                    (e as any).rotation = ((e as any).rotation || 0) + 0.1 * dtRatio;
                    if (e.y > CANVAS.HEIGHT + 100) { this.pool.push(e); continue; }
                } else {
                    e.x -= speed * dtRatio;
                    if (e.x + e.w < -100) { this.pool.push(e); continue; }
                }
            } else {
                let movementSpeed = e.type === 'dart_bullet' ? speed * 2 : (speed + e.crawlingSpeed);
                e.x -= movementSpeed * dtRatio;
                e.animFrame += (e.type === 'shell' ? 0.05 : 0.1) * dtRatio;
                if (e.type !== 'dart_bullet') {
                    const groundY = CANVAS.HEIGHT - CANVAS.GROUND_HEIGHT - e.h;
                    if (e.y < groundY) {
                        const vy = (e as any).vy || 0;
                        const newVy = vy + 0.25 * dtRatio;
                        (e as any).vy = newVy; e.y += newVy * dtRatio;
                        if (e.y > groundY) { e.y = groundY; (e as any).vy = 0; }
                    } else { e.y = groundY; }
                }
                if (e.x + e.w < -100) { this.pool.push(e); continue; }
            }
            if (writeIdx !== i) this.activeEnemies[writeIdx] = e;
            writeIdx++;
        }
        while (this.activeEnemies.length > writeIdx) this.activeEnemies.pop();
    }

    draw(ctx: CanvasRenderingContext2D): void {
        for (const e of this.activeEnemies) {
            ctx.save();
            ctx.translate(e.x + e.w / 2, e.y + e.h / 2);
            if ((e as any).dying) ctx.rotate((e as any).rotation || 0);
            if (e.type !== 'dart_bullet') ctx.scale(e.scaleX, e.scaleY);

            const baseW = 40; const baseH = 40;
            switch (e.type) {
                case 'shroomy': this.drawShroomy(ctx, baseW, baseH, e.color, e.animFrame, e.variant || 'Basic-v1'); break;
                case 'shell': this.drawShell(ctx, baseW, baseH, e.color, e.variant || 'Basic-v1', e.animFrame); break;
                case 'dart_bullet': this.drawDartBullet(ctx, -e.w / 2, -e.h / 2, e.w, e.h, e.variant || 'Classic-Blue'); break;
            }
            ctx.restore();
        }
    }

    private drawShroomy(ctx: CanvasRenderingContext2D, baseW: number, baseH: number, color: string, anim: number, variant: string): void {
        const walk = Math.sin(anim) * 4;
        ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(-baseW * 0.5, baseH * 0.2);
        ctx.bezierCurveTo(-baseW * 0.6, -baseH * 0.6, baseW * 0.6, -baseH * 0.6, baseW * 0.5, baseH * 0.2); ctx.fill();
        ctx.fillStyle = '#ffdead'; ctx.fillRect(-baseW * 0.2, baseH * 0.1, baseW * 0.4, baseH * 0.4);
        ctx.fillStyle = '#000'; ctx.fillRect(-baseW * 0.15, baseH * 0.2, 3, 3); ctx.fillRect(baseW * 0.05, baseH * 0.2, 3, 3);
        ctx.fillStyle = '#000'; ctx.fillRect(-baseW * 0.35 + walk, baseH * 0.4, baseW * 0.25, baseH * 0.1);
        ctx.fillRect(baseW * 0.1 - walk, baseH * 0.4, baseW * 0.25, baseH * 0.1);
        if (variant.toLowerCase().includes('v1')) {
            ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.beginPath(); ctx.arc(-baseW * 0.2, -baseH * 0.2, 4, 0, Math.PI * 2); ctx.fill();
        }
    }

    private drawShell(ctx: CanvasRenderingContext2D, baseW: number, baseH: number, color: string, variant: string, anim: number): void {
        const stretch = Math.sin(anim * 1.5) * 3; const bob = Math.abs(Math.cos(anim * 1.5)) * 2;
        ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(baseW * 0.1 + stretch / 2, baseH * 0.3, baseW * 0.4 + stretch, baseH * 0.15, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-baseW * 0.3 + stretch, baseH * 0.1, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-baseW * 0.25 + stretch, baseH * 0.1); ctx.lineTo(-baseW * 0.2 + stretch, -baseH * 0.1);
        ctx.moveTo(-baseW * 0.35 + stretch, baseH * 0.1); ctx.lineTo(-baseW * 0.4 + stretch, -baseH * 0.1); ctx.stroke();
        ctx.fillStyle = '#00fff7'; ctx.beginPath(); ctx.arc(-baseW * 0.2 + stretch, -baseH * 0.1, 2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(-baseW * 0.4 + stretch, -baseH * 0.1, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d2691e'; ctx.beginPath(); ctx.arc(baseW * 0.1, baseH * 0.05 - bob, baseH * 0.35, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#8b4513'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(baseW * 0.1, baseH * 0.05 - bob, baseH * 0.15, 0, Math.PI * 2); ctx.stroke();
        if (variant.toLowerCase().includes('v1')) {
            ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(baseW * 0.1, -baseH * 0.1 - bob, 5, 5);
        }
    }

    private drawDartBullet(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, variant: string): void {
        ctx.translate(x + w / 2, y + h / 2);
        let bodyColor1 = '#1a1a2e'; let bodyColor2 = '#16213e'; let bodyColor3 = '#0f3460';
        let accentColor: string = COLORS.NEON_BLUE;
        if (variant.toLowerCase().includes('neon') || variant.toLowerCase().includes('pink')) {
            bodyColor1 = '#000'; bodyColor2 = '#111'; accentColor = COLORS.NEON_PINK;
        }
        const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2); grad.addColorStop(0, bodyColor1); grad.addColorStop(0.5, bodyColor2); grad.addColorStop(1, bodyColor3);
        ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(-w * 0.2, -h * 0.5); ctx.quadraticCurveTo(-w * 0.6, 0, -w * 0.2, h * 0.5);
        ctx.lineTo(w * 0.4, h * 0.5); ctx.lineTo(w * 0.35, 0); ctx.lineTo(w * 0.4, -h * 0.5); ctx.closePath(); ctx.fill();
        ctx.fillStyle = accentColor; ctx.beginPath(); ctx.moveTo(-w * 0.35, -h * 0.1); ctx.lineTo(-w * 0.1, -h * 0.1);
        ctx.lineTo(-w * 0.2, h * 0.1); ctx.lineTo(-w * 0.4, h * 0.1); ctx.fill();
        const engG = ctx.createRadialGradient(w * 0.4, 0, 0, w * 0.4, 0, 10); engG.addColorStop(0, '#fff'); engG.addColorStop(1, accentColor);
        ctx.fillStyle = engG; ctx.beginPath(); ctx.arc(w * 0.4, 0, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#4e4e4e'; ctx.beginPath(); ctx.moveTo(w * 0.1, -h * 0.5); ctx.lineTo(w * 0.3, -h * 0.75); ctx.lineTo(w * 0.4, -h * 0.5); ctx.fill();
        ctx.beginPath(); ctx.moveTo(w * 0.1, h * 0.5); ctx.lineTo(w * 0.3, h * 0.75); ctx.lineTo(w * 0.4, h * 0.5); ctx.fill();
    }

    getEnemies(): GroundEnemy[] { return this.activeEnemies; }
}

/**
 * Utility to generate custom code-drawn icons for the shop
 */
export class IconDrawer {
    private static cache: Map<string, any> = new Map();

    static getEnergyIcon(type: string, size: number = 60): string {
        const cacheKey = `energy_${type}_${size}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d')!;

        ctx.clearRect(0, 0, size, size);
        ctx.save();
        const levelMatch = type.match(/lvl_(\d+)/);
        const isDefault = type === 'energy_default';
        const levelNum = levelMatch ? parseInt(levelMatch[1]) : (isDefault ? 0 : 0);
        let color: string | CanvasGradient = this.getColorForType(type);
        if (levelNum === 10) {
            const grad = ctx.createLinearGradient(20, 10, 80, 95);
            grad.addColorStop(0, '#ff0000'); // Red
            grad.addColorStop(0.16, '#ff7f00'); // Orange
            grad.addColorStop(0.33, '#ffff00'); // Yellow
            grad.addColorStop(0.5, '#00ff00'); // Green
            grad.addColorStop(0.66, '#0000ff'); // Blue
            grad.addColorStop(0.83, '#4b0082'); // Indigo
            grad.addColorStop(1, '#9400d3'); // Violet
            color = grad;
        }

        ctx.save();
        ctx.scale(size / 100, size / 100);

        // 1. Egg Shape (Ovoid)
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(50, 10);
        ctx.bezierCurveTo(30, 10, 20, 40, 20, 65);
        ctx.bezierCurveTo(20, 85, 35, 95, 50, 95);
        ctx.bezierCurveTo(65, 95, 80, 85, 80, 65);
        ctx.bezierCurveTo(80, 40, 70, 10, 50, 10);
        ctx.closePath();
        ctx.fill();

        // 2. 3D Shadow (Left half)
        ctx.fillStyle = 'rgba(0,0,0,0.15)';
        ctx.beginPath();
        ctx.moveTo(50, 10);
        ctx.bezierCurveTo(30, 10, 20, 40, 20, 65);
        ctx.bezierCurveTo(20, 85, 35, 95, 50, 95);
        ctx.lineTo(50, 10);
        ctx.fill();

        // 3. Boost Bolt (Tia sét)
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.beginPath();
        ctx.moveTo(53, 30);
        ctx.lineTo(40, 52);
        ctx.lineTo(50, 52);
        ctx.lineTo(47, 75);
        ctx.lineTo(62, 50);
        ctx.lineTo(52, 50);
        ctx.lineTo(53, 30);
        ctx.closePath();
        ctx.fill();

        // 4. Energy vein lines
        ctx.strokeStyle = 'rgba(0,0,0,0.15)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(22, 60);
        ctx.quadraticCurveTo(50, 70, 78, 60);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath();
        ctx.moveTo(25, 45);
        ctx.quadraticCurveTo(50, 55, 75, 45);
        ctx.stroke();

        // 5. Level Badge (Bảng hiển thị số) - Enlarged further
        ctx.fillStyle = 'rgba(0,0,0,0.85)';
        ctx.strokeStyle = levelNum === 10 ? '#fff' : color as string;
        ctx.lineWidth = 1.0;

        const rw = 26, rh = 18, br = 5;
        const rx = 50 - rw / 2;
        const ry = 84 - rh / 2;

        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(rx, ry, rw, rh, br);
        } else {
            ctx.rect(rx, ry, rw, rh);
        }
        ctx.fill();
        ctx.globalAlpha = 0.7;
        ctx.stroke();
        ctx.globalAlpha = 1.0;

        // Level Text - Enlarged further
        ctx.fillStyle = levelNum === 10 ? '#fff' : color as string;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `bold ${levelNum >= 10 ? '14px' : '18px'} Orbitron, sans-serif`;
        ctx.fillText(levelNum.toString(), 50, 84.5);

        // 6. Highlight (Điểm nhấn ánh sáng)
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(40, 20);
        ctx.quadraticCurveTo(50, 15, 60, 20);
        ctx.stroke();

        ctx.restore();
        const dataUrl = canvas.toDataURL();
        this.cache.set(cacheKey, dataUrl);
        return dataUrl;
    }

    private static getColorForType(type: string): string | CanvasGradient {
        switch (type) {
            case 'energy_default':
                return '#888';
            case 'energy_lvl_1':
                return '#9ca3af'; // 1. Xám
            case 'energy_lvl_2':
                return '#00ff5e'; // 2. Xanh lá
            case 'energy_lvl_3':
                return '#0062ff'; // 3. Xanh dương
            case 'energy_lvl_4':
                return '#8400ff'; // 4. Tím
            case 'energy_lvl_5':
                return '#ff6a00'; // 5. Cam
            case 'energy_lvl_6':
                return '#ff0000'; // 6. Đỏ
            case 'energy_lvl_7':
                return '#ffff00'; // 7. Vàng
            case 'energy_lvl_8':
                return '#00ffe1'; // 8. Xanh ngọc
            case 'energy_lvl_9':
                return '#ff0080'; // 9. Hồng
            case 'energy_lvl_10':
                return '#F8FAFC'; // 10. Trắng
            default:
                return '#888';
        }
    }

    static drawEgg(ctx: CanvasRenderingContext2D, size: number): void {
        const colorMain = '#ffd700'; // Neon Gold
        const colorLight = '#fff4a3';
        const colorDark = '#8a6d00';

        ctx.save();
        ctx.translate(size / 2, size / 2);

        // 3D Egg Shape with Radial Gradient
        const grad = ctx.createRadialGradient(
            -size * 0.1,
            -size * 0.1,
            size * 0.05,
            0,
            0,
            size * 0.4
        );
        grad.addColorStop(0, colorLight);
        grad.addColorStop(0.3, colorMain);
        grad.addColorStop(1, colorDark);

        ctx.fillStyle = grad;
        ctx.strokeStyle = colorDark; // Changed from white to gold-dark for harmony
        ctx.lineWidth = size * 0.03;

        // No Shadow for absolute clean look
        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;

        // Draw Egg (slightly taller vertically)
        ctx.beginPath();
        const rx = size * 0.32;
        const ry = size * 0.42;
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Neon Glow section removed entirely for clean look

        // Unique Special Symbol - REMOVED for plain Egg look
        ctx.restore();
    }

    static getEggCanvas(size: number = 60): HTMLCanvasElement {
        const cacheKey = `egg_canvas_${size}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey);

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { alpha: true })!;
        this.drawEgg(ctx, size);

        this.cache.set(cacheKey, canvas);
        return canvas;
    }

    static getEggBagCanvas(
        size: number = 60,
        level: number = 1
    ): HTMLCanvasElement {
        const cacheKey = `egg_bag_${level}_${size}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { alpha: true })!;

        const lv = Math.max(1, Math.min(10, Math.floor(level)));
        const colors = [
            '#9ca3af',
            '#00ff5e',
            '#0062ff',
            '#8400ff',
            '#ff6a00',
            '#ff0000',
            '#ffff00',
            '#00ffe1',
            '#ff0080',
            '#F8FAFC',
        ];
        const color = colors[lv - 1];

        ctx.save();
        ctx.scale(size / 100, size / 100);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(22, 50);
        ctx.bezierCurveTo(20, 80, 30, 95, 50, 95);
        ctx.bezierCurveTo(70, 95, 80, 80, 78, 50);
        ctx.bezierCurveTo(78, 35, 65, 30, 50, 30);
        ctx.bezierCurveTo(35, 30, 22, 35, 22, 50);
        ctx.fill();

        ctx.fillStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath();
        ctx.moveTo(50, 30);
        ctx.bezierCurveTo(65, 30, 78, 35, 78, 50);
        ctx.bezierCurveTo(78, 80, 70, 95, 50, 95);
        ctx.fill();

        ctx.fillStyle = color;
        ctx.strokeStyle = 'rgba(0,0,0,0.1)';
        ctx.beginPath();
        ctx.moveTo(35, 30);
        ctx.quadraticCurveTo(30, 20, 35, 10);
        ctx.quadraticCurveTo(42, 15, 50, 10);
        ctx.quadraticCurveTo(58, 15, 65, 10);
        ctx.quadraticCurveTo(70, 20, 65, 30);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(0,0,0,0.3)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(33, 32);
        ctx.quadraticCurveTo(50, 28, 67, 32);
        ctx.stroke();

        ctx.fillStyle = 'rgba(0,0,0,0.8)';
        ctx.beginPath();
        if (ctx.roundRect) {
            ctx.roundRect(42, 20, 16, 12, 3);
        } else {
            ctx.rect(42, 20, 16, 12);
        }
        ctx.fill();

        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'bold 9px Orbitron, sans-serif';
        ctx.fillText(lv.toString(), 50, 27);

        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(50, 62, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(30, 55);
        ctx.quadraticCurveTo(35, 50, 45, 50);
        ctx.stroke();

        ctx.restore();

        this.cache.set(cacheKey, canvas);
        return canvas;
    }

    static getFeatherCanvas(size: number = 60): HTMLCanvasElement {
        const cacheKey = `feather_canvas_${size}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { alpha: true })!;

        const color = '#fbbf24'; // Màu vàng tương tự egg

        ctx.save();
        ctx.scale(size / 100, size / 100);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // Rotate 35 deg around center 50,50
        ctx.translate(50, 50);
        ctx.rotate((35 * Math.PI) / 180);
        ctx.translate(-50, -50);

        // Stem
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.4;
        ctx.beginPath();
        ctx.moveTo(50, 105);
        ctx.bezierCurveTo(50, 105, 48, 50, 50, 10);
        ctx.stroke();

        ctx.globalAlpha = 1.0;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(50, 10);
        ctx.bezierCurveTo(30, 15, 20, 40, 20, 60);
        ctx.lineTo(28, 65);
        ctx.lineTo(20, 70);
        ctx.lineTo(30, 75);
        ctx.lineTo(25, 80);
        ctx.quadraticCurveTo(35, 90, 50, 90);
        ctx.fill();

        ctx.globalAlpha = 0.7;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(50, 10);
        ctx.bezierCurveTo(70, 15, 80, 40, 80, 60);
        ctx.lineTo(72, 65);
        ctx.lineTo(80, 70);
        ctx.lineTo(70, 75);
        ctx.lineTo(75, 80);
        ctx.quadraticCurveTo(65, 90, 50, 90);
        ctx.fill();

        ctx.globalAlpha = 0.8;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(50, 90);
        ctx.quadraticCurveTo(40, 94, 32, 90);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(50, 90);
        ctx.quadraticCurveTo(60, 94, 68, 90);
        ctx.stroke();

        ctx.globalAlpha = 0.5;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(50, 92);
        ctx.lineTo(46, 98);
        ctx.moveTo(50, 92);
        ctx.lineTo(54, 98);
        ctx.stroke();

        // Gân lông
        ctx.globalAlpha = 0.1;
        ctx.strokeStyle = '#000';
        ctx.beginPath();
        ctx.moveTo(50, 30);
        ctx.lineTo(70, 35);
        ctx.moveTo(50, 50);
        ctx.lineTo(75, 55);
        ctx.moveTo(50, 70);
        ctx.lineTo(65, 75);
        ctx.moveTo(50, 30);
        ctx.lineTo(30, 35);
        ctx.moveTo(50, 50);
        ctx.lineTo(25, 55);
        ctx.moveTo(50, 70);
        ctx.lineTo(35, 75);
        ctx.stroke();

        ctx.globalAlpha = 1.0;
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(50, 48, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.globalAlpha = 0.1;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(40, 20);
        ctx.quadraticCurveTo(50, 15, 60, 20);
        ctx.stroke();

        ctx.restore();

        this.cache.set(cacheKey, canvas);
        return canvas;
    }

    static getFeatherIcon(size: number = 60): string {
        const cacheKey = `feather_url_${size}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey);

        const canvas = this.getFeatherCanvas(size);
        const dataUrl = canvas.toDataURL();
        this.cache.set(cacheKey, dataUrl);
        return dataUrl;
    }

    static getEggIcon(size: number = 60): string {
        const cacheKey = `egg_url_${size}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey);

        const canvas = this.getEggCanvas(size);
        const dataUrl = canvas.toDataURL();
        this.cache.set(cacheKey, dataUrl);
        return dataUrl;
    }

    static getSimpleIcon(
        type:
            | 'success'
            | 'error'
            | 'shop'
            | 'settings'
            | 'fullscreen'
            | 'leaderboard'
            | 'map_0'
            | 'map_1'
            | 'map_2'
            | 'map_3'
            | 'map_4'
            | 'map_5'
            | 'egg'
            | 'feather'
            | 'hand',
        size: number = 60
    ): string {
        const cacheKey = `simple_${type}_${size}`;
        if (this.cache.has(cacheKey)) return this.cache.get(cacheKey)!;

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d')!;

        ctx.translate(size / 2, size / 2);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        switch (type) {
            case 'success':
                this.drawCheckmark(ctx, size);
                break;
            case 'error':
                this.drawCross(ctx, size);
                break;
            case 'shop':
                this.drawShop(ctx, size);
                break;
            case 'settings':
                this.drawGear(ctx, size);
                break;
            case 'fullscreen':
                this.drawFullscreen(ctx, size);
                break;
            case 'leaderboard':
                this.drawLeaderboard(ctx, size);
                break;
            case 'map_0':
                this.drawMapIcon(ctx, size, 'hightech');
                break; // Neon City
            case 'map_1':
                this.drawMapIcon(ctx, size, 'jungle');
                break; // Techno Jungle
            case 'map_2':
                this.drawMapIcon(ctx, size, 'ocean');
                break; // Ocean Abyss
            case 'map_3':
                this.drawMapIcon(ctx, size, 'volcano');
                break; // Volcano Core
            case 'map_4':
                this.drawMapIcon(ctx, size, 'space');
                break; // Star Forge
            case 'map_5':
                this.drawMapIcon(ctx, size, 'sunny');
                break; // Sunny Highlands
            case 'egg':
                ctx.restore(); // Reset translate for getEggIcon which also translates
                return this.getEggIcon(size);
            case 'feather':
                ctx.restore(); // Use getFeatherIcon
                return this.getFeatherIcon(size);
            case 'hand':
                this.drawTapIcon(ctx, size);
                break;
            case 'backpack' as any:
                this.drawBackpack(ctx, size);
                break;
            case 'ad' as any:
                this.drawAdIcon(ctx, size);
                break;
            case 'retry' as any:
                this.drawRetryIcon(ctx, size);
                break;
        }

        const dataUrl = canvas.toDataURL();
        this.cache.set(cacheKey, dataUrl);
        return dataUrl;
    }

    private static drawAdIcon(ctx: CanvasRenderingContext2D, size: number) {
        const color = '#ffffff';
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.shadowColor = color;
        ctx.shadowBlur = 5;

        const s = size * 0.4;
        // Box
        ctx.strokeRect(-s, -s * 0.7, s * 2, s * 1.4);

        // Play triangle
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(-s * 0.3, -s * 0.4);
        ctx.lineTo(s * 0.4, 0);
        ctx.lineTo(-s * 0.3, s * 0.4);
        ctx.closePath();
        ctx.fill();
    }

    private static drawRetryIcon(ctx: CanvasRenderingContext2D, size: number) {
        const color = '#ff3333'; // Neon Red
        ctx.strokeStyle = color;
        ctx.lineWidth = 5;
        ctx.lineCap = 'butt'; // Sharper look
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;

        const r = size * 0.32;
        // Thicker, more open arc
        ctx.beginPath();
        ctx.arc(0, 0, r, -Math.PI * 0.2, Math.PI * 1.4);
        ctx.stroke();

        // Stylish Arrow head
        ctx.fillStyle = color;
        ctx.beginPath();
        const angle = -Math.PI * 0.2;
        const ax = Math.cos(angle) * r;
        const ay = Math.sin(angle) * r;

        ctx.translate(ax, ay);
        ctx.rotate(angle + Math.PI / 2);

        ctx.moveTo(0, 0);
        ctx.lineTo(-size * 0.15, -size * 0.05);
        ctx.lineTo(0, size * 0.15);
        ctx.lineTo(size * 0.15, -size * 0.05);
        ctx.closePath();
        ctx.fill();

        ctx.rotate(-(angle + Math.PI / 2));
        ctx.translate(-ax, -ay);
    }

    private static drawTapIcon(ctx: CanvasRenderingContext2D, size: number) {
        const color = '#00fff7'; // Neon Blue
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;

        const s = size * 0.4;

        // Draw a simplified "Finger" tapping/touching
        ctx.beginPath();
        // Finger tip (Circle or Rounded end)
        ctx.arc(0, -s * 0.2, s * 0.2, Math.PI, 0);
        // Finger body
        ctx.lineTo(s * 0.2, s * 0.8);
        ctx.lineTo(-s * 0.2, s * 0.8);
        ctx.closePath();
        ctx.stroke();

        // Ripple/Tap effect circles
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, -s * 0.2, s * 0.4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(0, -s * 0.2, s * 0.6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1.0;
    }

    private static drawCheckmark(ctx: CanvasRenderingContext2D, size: number) {
        const r = size * 0.4;
        ctx.strokeStyle = '#39ff14'; // Neon Green
        ctx.lineWidth = 4;
        ctx.shadowColor = '#39ff14';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-r * 0.5, 0);
        ctx.lineTo(-r * 0.1, r * 0.4);
        ctx.lineTo(r * 0.5, -r * 0.4);
        ctx.stroke();
    }

    private static drawCross(ctx: CanvasRenderingContext2D, size: number) {
        const r = size * 0.4;
        ctx.strokeStyle = '#ff003c'; // Neon Red
        ctx.lineWidth = 4;
        ctx.shadowColor = '#ff003c';
        ctx.shadowBlur = 10;

        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(-r * 0.4, -r * 0.4);
        ctx.lineTo(r * 0.4, r * 0.4);
        ctx.moveTo(r * 0.4, -r * 0.4);
        ctx.lineTo(-r * 0.4, r * 0.4);
        ctx.stroke();
    }

    private static drawShop(ctx: CanvasRenderingContext2D, size: number) {
        const color = '#00fff7'; // Neon Blue
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;

        const s = size * 0.5; // Scale factor relative to half size

        // Centering adjustment
        ctx.translate(-size * 0.05, size * 0.05);

        ctx.beginPath();
        // Handle start (left)
        ctx.moveTo(-s, -s * 0.8);
        ctx.lineTo(-s * 0.7, -s * 0.8);
        // Back of cart (downwards)
        ctx.lineTo(-s * 0.5, s * 0.4);
        // Bottom of basket
        ctx.lineTo(s * 0.6, s * 0.4);
        // Front of basket (upwards angled)
        ctx.lineTo(s * 0.8, -s * 0.4);
        // Top of basket (back to handle/back connection)
        ctx.lineTo(-s * 0.6, -s * 0.4);
        ctx.stroke();

        // Internal Grid Lines (Horizontal)
        ctx.beginPath();
        ctx.moveTo(-s * 0.55, -s * 0.1);
        ctx.lineTo(s * 0.7, -s * 0.1);
        ctx.stroke();

        // Internal Grid Lines (Vertical)
        ctx.beginPath();
        ctx.moveTo(0, s * 0.4); // Middle bottom
        ctx.lineTo(0.1 * s, -s * 0.4); // Middle top
        ctx.stroke();

        // Wheels
        ctx.fillStyle = color;
        const wheelR = size * 0.08;

        ctx.beginPath();
        ctx.arc(-s * 0.2, s * 0.7, wheelR, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(s * 0.4, s * 0.7, wheelR, 0, Math.PI * 2);
        ctx.fill();
    }

    private static drawGear(ctx: CanvasRenderingContext2D, size: number) {
        ctx.strokeStyle = '#00fff7'; // Cyan
        ctx.fillStyle = '#00fff7';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#00fff7';
        ctx.shadowBlur = 5;

        const outerR = size * 0.35;
        const innerR = size * 0.25;
        const teeth = 8;

        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
            const angle = (Math.PI * 2 * i) / (teeth * 2);
            const r = i % 2 === 0 ? outerR : innerR * 1.1;
            const x = Math.cos(angle) * r;
            const y = Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, 0, size * 0.1, 0, Math.PI * 2);
        ctx.fill();
    }

    private static drawFullscreen(ctx: CanvasRenderingContext2D, size: number) {
        ctx.strokeStyle = '#00fff7'; // Neon Blue
        ctx.lineWidth = 3;
        ctx.shadowColor = '#00fff7';
        ctx.shadowBlur = 5;

        const s = size * 0.2;
        const d = size * 0.4; // dist from center

        ctx.beginPath();
        // TL
        ctx.moveTo(-d, -d + s);
        ctx.lineTo(-d, -d);
        ctx.lineTo(-d + s, -d);
        // TR
        ctx.moveTo(d, -d + s);
        ctx.lineTo(d, -d);
        ctx.lineTo(d - s, -d);
        // BR
        ctx.moveTo(d, d - s);
        ctx.lineTo(d, d);
        ctx.lineTo(d - s, d);
        // BL
        ctx.moveTo(-d, d - s);
        ctx.lineTo(-d, d);
        ctx.lineTo(-d + s, d);
        ctx.stroke();
    }

    private static drawMapIcon(
        ctx: CanvasRenderingContext2D,
        size: number,
        type: string
    ) {
        const s = size * 0.3;

        if (type === 'sunny') {
            // Map 5
            ctx.fillStyle = '#facc15'; // Sun
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(0, -5, s, 0, Math.PI * 2);
            ctx.fill();
            // Hills
            ctx.fillStyle = '#4ade80'; // Green
            ctx.beginPath();
            ctx.moveTo(-s * 2, size / 2);
            ctx.quadraticCurveTo(-s, 0, 0, size / 2);
            ctx.quadraticCurveTo(s, 0, s * 2, size / 2);
            ctx.fill();
        } else if (type === 'hightech') {
            // Neon City Map 0
            ctx.fillStyle = '#00fff7';
            ctx.shadowColor = '#00fff7';
            ctx.shadowBlur = 10;
            // Buildings
            ctx.fillRect(-15, 0, 10, 20);
            ctx.fillRect(-2, -10, 8, 30);
            ctx.fillRect(10, 5, 10, 15);
        } else if (type === 'jungle') {
            // Jungle Map 1
            ctx.strokeStyle = '#39ff14';
            ctx.shadowColor = '#39ff14';
            ctx.shadowBlur = 5;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, 20);
            ctx.lineTo(0, -15);
            ctx.stroke();
            // Leaves
            ctx.beginPath();
            ctx.ellipse(-5, -5, 8, 3, Math.PI / 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.ellipse(5, -10, 8, 3, -Math.PI / 4, 0, Math.PI * 2);
            ctx.stroke();
        } else if (type === 'ocean') {
            // Ocean Map 2
            const s = size * 0.4;
            ctx.strokeStyle = '#0ea5e9'; // Sky Blue
            ctx.lineWidth = 3;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#0ea5e9';
            ctx.shadowBlur = 8;

            // Wave 1
            ctx.beginPath();
            ctx.moveTo(-s, 0);
            ctx.bezierCurveTo(-s / 2, -s / 2, 0, s / 2, s, -5);
            ctx.stroke();

            // Wave 2 (lower)
            ctx.beginPath();
            ctx.moveTo(-s + 5, 12);
            ctx.bezierCurveTo(-s / 2, 12 - s / 3, 0, 12 + s / 3, s - 5, 8);
            ctx.stroke();

            // Bubbles
            ctx.shadowBlur = 5;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(-10, -15, 3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(15, -10, 4, 0, Math.PI * 2);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(5, -25, 2, 0, Math.PI * 2);
            ctx.stroke();
        } else if (type === 'volcano') {
            // Volcano Map 3
            const s = size * 0.35;
            // Base
            ctx.fillStyle = '#b91c1c'; // Dark Red
            ctx.shadowColor = '#ef4444';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.moveTo(-s, s);
            ctx.lineTo(-s / 3, -s / 2); // Left slope
            // Crater
            ctx.quadraticCurveTo(0, -s / 2 + 5, s / 3, -s / 2);
            ctx.lineTo(s, s); // Right slope
            ctx.closePath();
            ctx.fill();

            // Lava Flow
            ctx.fillStyle = '#fca5a5'; // Light Red/Orange
            ctx.beginPath();
            ctx.moveTo(-2, -s / 2 + 3);
            ctx.quadraticCurveTo(0, 0, 2, -s / 2 + 3);
            ctx.fill();

            // Eruption particles
            ctx.fillStyle = '#ef4444';
            for (let i = 0; i < 4; i++) {
                const ox = (Math.random() - 0.5) * 15;
                const oy = -s / 2 - 5 - Math.random() * 12;
                const r = 2 + Math.random() * 2;
                ctx.beginPath();
                ctx.arc(ox, oy, r, 0, Math.PI * 2);
                ctx.fill();
            }
        } else if (type === 'space') {
            // Star Forge Map 4 -> Now Earth Style
            const r = size * 0.35;
            const color = '#00fff7'; // Neon Blue

            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;
            ctx.fillStyle = color;

            // Earth Circle Outline
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();

            // Simple "Continent" shapes inside (Cyber styled)
            // Americas approximation
            ctx.beginPath();
            ctx.moveTo(-r * 0.4, -r * 0.5);
            ctx.bezierCurveTo(
                -r * 0.1,
                -r * 0.6,
                r * 0.2,
                -r * 0.2,
                r * 0.3,
                -r * 0.4
            ); // North
            ctx.bezierCurveTo(r * 0.1, 0, -r * 0.1, 0.2, r * 0.2, r * 0.6); // South tail
            ctx.bezierCurveTo(-r * 0.2, r * 0.4, -r * 0.5, 0, -r * 0.4, -r * 0.5); // West side
            ctx.globalAlpha = 0.3;
            ctx.fill();
            ctx.globalAlpha = 1.0;
            ctx.stroke();

            // Eurasia/Africa approximation
            ctx.beginPath();
            ctx.moveTo(r * 0.5, -r * 0.6);
            ctx.quadraticCurveTo(r * 0.8, -r * 0.2, r * 0.5, r * 0.5);
            ctx.quadraticCurveTo(r * 0.2, r * 0.2, r * 0.5, -r * 0.6);
            ctx.globalAlpha = 0.3;
            ctx.fill();
            ctx.globalAlpha = 1.0;
            ctx.stroke();

            // Grid lines (Latitude / Longitude) for Cyber feel
            ctx.beginPath();
            ctx.ellipse(0, 0, r, r * 0.4, 0, 0, Math.PI * 2); // Equator
            ctx.stroke();

            ctx.beginPath();
            ctx.ellipse(0, 0, r * 0.4, r, 0, 0, Math.PI * 2); // Meridian
            ctx.stroke();

            // Satellites / Stars
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(-r * 1.2, -r * 0.8, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(r * 1.1, r * 0.9, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    private static drawBackpack(ctx: CanvasRenderingContext2D, size: number) {
        const color = '#00fff7'; // Neon Blue
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = color;
        ctx.shadowBlur = 8;

        const s = size * 0.4;

        // Backpack main body
        ctx.strokeRect(-s * 0.7, -s * 0.5, s * 1.4, s * 1.2);

        // Straps
        ctx.beginPath();
        ctx.moveTo(-s * 0.4, -s * 0.5);
        ctx.quadraticCurveTo(-s * 0.4, -s * 0.9, 0, -s * 0.9);
        ctx.quadraticCurveTo(s * 0.4, -s * 0.9, s * 0.4, -s * 0.5);
        ctx.stroke();

        // Front pocket
        ctx.strokeRect(-s * 0.5, -s * 0.1, s, s * 0.6);

        // Neon detail (vertical line)
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.3);
        ctx.lineTo(0, s * 0.1);
        ctx.stroke();
    }

    private static drawLeaderboard(ctx: CanvasRenderingContext2D, size: number) {
        const color = '#00fff7'; // Neon Blue
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.shadowColor = color;
        ctx.shadowBlur = 10;

        const s = size * 0.35;

        // Base/Pedestal
        ctx.beginPath();
        ctx.moveTo(-s * 0.6, s * 0.8);
        ctx.lineTo(s * 0.6, s * 0.8);
        ctx.moveTo(0, s * 0.8);
        ctx.lineTo(0, s * 0.5);
        ctx.stroke();

        // Cup Bowl
        ctx.beginPath();
        ctx.moveTo(-s * 0.5, -s * 0.4);
        ctx.bezierCurveTo(-s * 0.5, s * 0.5, s * 0.5, s * 0.5, s * 0.5, -s * 0.4);
        ctx.lineTo(-s * 0.5, -s * 0.4);
        ctx.stroke();

        // Handles
        ctx.beginPath();
        // Left handle
        ctx.moveTo(-s * 0.5, -s * 0.1);
        ctx.quadraticCurveTo(-s * 0.8, -s * 0.1, -s * 0.8, -s * 0.4);
        ctx.quadraticCurveTo(-s * 0.8, -s * 0.6, -s * 0.5, -s * 0.6);
        // Right handle
        ctx.moveTo(s * 0.5, -s * 0.1);
        ctx.quadraticCurveTo(s * 0.8, -s * 0.1, s * 0.8, -s * 0.4);
        ctx.quadraticCurveTo(s * 0.8, -s * 0.6, s * 0.5, -s * 0.6);
        ctx.stroke();

        // Star or detail in middle
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.15, 0, Math.PI * 2);
        ctx.stroke();
    }
}

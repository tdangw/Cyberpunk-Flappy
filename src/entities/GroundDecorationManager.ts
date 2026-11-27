export class GroundDecorationManager {
    private decorations: { x: number; y: number; type: string; variant: number; scale: number; rotation: number }[] = [];
    private groundCracks: { x: number; y: number; seed: number }[] = [];
    private density: number = 60;
    private nextGap: number = 0;
    private patternCount: number = 0;
    private currentPattern: string = 'random';
    private currentTheme: string = 'neon';

    constructor() { }

    reset(width: number, height: number, groundHeight: number, theme: string = 'neon'): void {
        this.decorations = [];
        this.nextGap = Math.random() * this.density + 10;
        this.patternCount = 0;
        this.currentPattern = 'random';
        this.currentTheme = theme;
        this.groundCracks = [];

        // Pre-fill screen
        let currentX = 0;
        while (currentX < width + 100) {
            this.spawnDecorationAt(currentX, height, groundHeight);
            currentX += this.density + Math.random() * 20;
        }
    }

    update(speed: number, dtRatio: number, width: number, height: number, groundHeight: number): void {
        // Scroll decorations
        for (let i = this.decorations.length - 1; i >= 0; i--) {
            this.decorations[i].x -= speed * dtRatio;
            if (this.decorations[i].x < -50) {
                this.decorations.splice(i, 1);
            }
        }

        // Scroll cracks
        for (let i = this.groundCracks.length - 1; i >= 0; i--) {
            this.groundCracks[i].x -= speed * dtRatio;
            if (this.groundCracks[i].x < -100) {
                this.groundCracks.splice(i, 1);
            }
        }

        // Spawn new ones based on gap from the last added decoration
        const lastDecorX = this.decorations.length > 0
            ? this.decorations[this.decorations.length - 1].x
            : -1000;

        const spawnX = width + 50;

        if (spawnX - lastDecorX > this.nextGap) {
            if (this.decorations.length < 50) {
                this.spawnDecorationAt(width + 50, height, groundHeight);
            }
            this.nextGap = this.density + Math.random() * 20;
        }
    }

    private spawnDecorationAt(x: number, height: number, groundHeight: number): void {
        // Pattern Selection Logic based on Theme
        if (this.patternCount <= 0) {
            const rand = Math.random();
            this.patternCount = 1 + Math.floor(Math.random() * 3);

            if (this.currentTheme === 'jungle' || this.currentTheme === 'sunny') {
                if (rand < 0.4) this.currentPattern = 'grass';
                else if (rand < 0.7) this.currentPattern = 'flower';
                else if (rand < 0.85) this.currentPattern = 'mushroom';
                else this.currentPattern = 'neon_snail';
            } else if (this.currentTheme === 'neon' || this.currentTheme === 'forge') {
                if (rand < 0.5) this.currentPattern = 'rock';
                else if (rand < 0.8) this.currentPattern = 'bullet_case';
                else this.currentPattern = 'energy_cell';
            } else if (this.currentTheme === 'ocean') {
                if (rand < 0.5) this.currentPattern = 'grass'; // Kelp
                else if (rand < 0.8) this.currentPattern = 'rock'; // Coral
                else this.currentPattern = 'neon_snail'; // Sea shell/snail
            } else if (this.currentTheme === 'volcano') {
                if (rand < 0.6) this.currentPattern = 'rock'; // Obsidian
                else if (rand < 0.9) this.currentPattern = 'energy_cell';
                else this.currentPattern = 'bullet_case';
            } else {
                this.currentPattern = 'random';
            }
        }

        let type = 'grass';
        if (this.currentPattern === 'random') {
            const types = ['grass', 'grass', 'flower', 'rock'];
            type = types[Math.floor(Math.random() * types.length)];
        } else {
            type = this.currentPattern;
            if (Math.random() < 0.15) {
                const noiseTypes = ['grass', 'flower', 'rock'];
                type = noiseTypes[Math.floor(Math.random() * noiseTypes.length)];
            }
        }

        this.patternCount--;

        let y = height - groundHeight;
        let scale = 0.8 + Math.random() * 0.4;
        let rotation = (Math.random() - 0.5) * 0.2;

        this.decorations.push({
            x: x,
            y: y,
            type: type,
            variant: Math.floor(Math.random() * 3),
            scale: scale,
            rotation: rotation
        });
    }

    addCrackToGround(x: number, y: number): void {
        this.groundCracks.push({
            x: x,
            y: y,
            seed: Math.random()
        });
    }

    render(ctx: CanvasRenderingContext2D): void {
        ctx.save();
        for (const dec of this.decorations) {
            if (dec.x < -50 || dec.x > ctx.canvas.width + 50) continue;

            ctx.save();
            ctx.translate(dec.x, dec.y);
            ctx.scale(dec.scale, dec.scale);
            ctx.rotate(dec.rotation);

            if (dec.type === 'grass') {
                this.drawGrass(ctx, dec.variant);
            } else if (dec.type === 'flower') {
                this.drawFlower(ctx, dec.variant);
            } else if (dec.type === 'rock') {
                this.drawRock(ctx, dec.variant);
            } else if (dec.type === 'mushroom') {
                this.drawMushroom(ctx, dec.variant);
            } else if (dec.type === 'neon_snail') {
                this.drawNeonSnail(ctx, dec.variant);
            } else if (dec.type === 'bullet_case') {
                this.drawBulletCase(ctx, dec.variant);
            } else if (dec.type === 'energy_cell') {
                this.drawEnergyCell(ctx, dec.variant);
            }

            ctx.restore();
        }

        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        for (const crack of this.groundCracks) {
            this.drawCrackDecoration(ctx, crack.x, crack.y, crack.seed);
        }
        ctx.restore();
    }

    private drawCrackDecoration(ctx: CanvasRenderingContext2D, x: number, y: number, seed: number): void {
        ctx.save();
        ctx.lineJoin = 'miter';
        ctx.lineCap = 'butt';

        const getJaggedPath = (sx: number, sy: number, angle: number, radius: number, jitterScale: number = 0.6) => {
            let curX = sx;
            let curY = sy;
            const segments = 5;
            const step = radius / segments;
            const points: { x: number, y: number }[] = [{ x: sx, y: sy }];

            for (let i = 0; i < segments; i++) {
                const jitter = (Math.sin(seed * 4200 + i * 1.8) * 0.4 +
                    Math.sin(seed * 2222 - i * 0.9) * 0.3) * jitterScale;
                curX += Math.cos(angle + jitter) * step;
                curY += Math.sin(angle + jitter) * step * 0.5;
                points.push({ x: curX, y: curY });
            }
            return points;
        };

        const gapCount = 2 + Math.floor(seed * 2);
        const angles: number[] = [];
        for (let i = 0; i < gapCount; i++) angles.push((i / gapCount) * Math.PI + (seed * 0.4 - 0.2));

        angles.forEach((ang, idx) => {
            const len = 12 + (Math.sin(seed * idx) + 1) * 15;
            const pts = getJaggedPath(x, y, ang, len);
            const isMain = idx % 2 === 0 || seed > 0.8;
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));

            ctx.lineWidth = isMain ? (1.5 + seed * 2) : (0.5 + seed * 0.5);
            ctx.strokeStyle = isMain ? `rgba(0,0,0,${0.5 + seed * 0.2})` : `rgba(0,0,0,${0.2 + seed * 0.2})`;
            ctx.stroke();

            if (isMain && seed > 0.2) {
                const bPtIdx = 2 + Math.floor(seed * 2);
                if (bPtIdx < pts.length) {
                    const bPt = pts[bPtIdx];
                    const bAng = ang + (idx % 2 === 0 ? 0.6 : -0.6);
                    const bPts = getJaggedPath(bPt.x, bPt.y, bAng, len * 0.4);
                    ctx.beginPath();
                    ctx.moveTo(bPt.x, bPt.y);
                    bPts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
                    ctx.lineWidth = ctx.lineWidth * 0.6;
                    ctx.stroke();
                }
            }

            if (isMain) {
                ctx.beginPath();
                ctx.moveTo(pts[0].x, pts[0].y - 0.5);
                pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y - 0.5));
                ctx.lineWidth = 0.5;
                ctx.strokeStyle = 'rgba(255,255,255,0.1)';
                ctx.stroke();
            }
        });

        const hairlineCount = 3 + Math.floor(seed * 6);
        ctx.strokeStyle = `rgba(0,0,0,${0.1 + seed * 0.15})`;
        ctx.lineWidth = 0.4;
        for (let i = 0; i < hairlineCount; i++) {
            const ang = (seed * Math.PI) + (Math.sin(i * 123) * 1.5);
            const pts = getJaggedPath(x, y, ang, 6 + seed * 10, 1.2);
            ctx.beginPath();
            ctx.moveTo(pts[0].x, pts[0].y);
            pts.slice(1).forEach(p => ctx.lineTo(p.x, p.y));
            ctx.stroke();
        }

        ctx.restore();
    }

    private drawGrass(ctx: CanvasRenderingContext2D, variant: number): void {
        const theme = this.currentTheme;
        if (theme === 'ocean') {
            ctx.strokeStyle = '#10b981'; // Teal for kelp
            ctx.fillStyle = '#065f46';
        } else {
            ctx.strokeStyle = '#4ade80';
            ctx.fillStyle = '#22c55e';
        }
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';

        ctx.beginPath();
        if (variant === 0) {
            ctx.moveTo(0, 0); ctx.quadraticCurveTo(-5, -15, -10, -5);
            ctx.moveTo(0, 0); ctx.quadraticCurveTo(2, -20, 0, -10);
            ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -12, 10, -2);
            ctx.stroke();
        } else if (variant === 1) {
            ctx.moveTo(0, 0);
            ctx.arc(0, -5, 8, Math.PI, 0);
            ctx.fill();
        } else {
            ctx.moveTo(0, 0); ctx.lineTo(-2, -18);
            ctx.moveTo(3, 0); ctx.lineTo(5, -15);
            ctx.stroke();
        }
    }

    private drawFlower(ctx: CanvasRenderingContext2D, variant: number): void {
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(5, -10, 0, -20);
        ctx.stroke();

        ctx.fillStyle = variant === 0 ? '#f472b6' : (variant === 1 ? '#facc15' : '#c084fc');
        ctx.beginPath();
        ctx.arc(0, -20, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(0, -20, 2, 0, Math.PI * 2);
        ctx.fill();
    }

    private drawRock(ctx: CanvasRenderingContext2D, variant: number): void {
        const theme = this.currentTheme;
        if (theme === 'ocean') {
            ctx.fillStyle = variant === 0 ? '#fb7185' : (variant === 1 ? '#38bdf8' : '#fbbf24');
        } else if (theme === 'volcano') {
            ctx.fillStyle = '#111';
        } else {
            ctx.fillStyle = '#555';
        }

        ctx.beginPath();
        if (variant === 0) {
            ctx.arc(0, 0, 8, Math.PI, 0);
        } else if (variant === 1) {
            ctx.moveTo(-10, 0);
            ctx.lineTo(-5, -8);
            ctx.lineTo(5, -12);
            ctx.lineTo(12, 0);
        } else {
            ctx.arc(-4, 0, 5, Math.PI, 0);
            ctx.arc(4, 0, 7, Math.PI, 0);
        }
        ctx.fill();

        if (theme === 'ocean') {
            ctx.fillStyle = 'rgba(255,255,255,0.3)';
            ctx.beginPath();
            ctx.arc(-2, -4, 1.5, 0, Math.PI * 2);
            ctx.arc(3, -6, 1, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    private drawMushroom(ctx: CanvasRenderingContext2D, variant: number): void {
        ctx.fillStyle = '#e5e7eb';
        ctx.fillRect(-2, -8, 4, 8);
        const colors = ['#ef4444', '#a855f7', '#8b5cf6'];
        ctx.fillStyle = colors[variant % colors.length];
        ctx.beginPath();
        ctx.ellipse(0, -8, 10, 6, 0, Math.PI, 0);
        ctx.fill();
        if (variant === 0) {
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            ctx.arc(-4, -10, 1.5, 0, Math.PI * 2);
            ctx.arc(3, -9, 1.2, 0, Math.PI * 2);
            ctx.arc(0, -12, 1, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    private drawNeonSnail(ctx: CanvasRenderingContext2D, variant: number): void {
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.ellipse(-2, -2, 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(4, -3); ctx.lineTo(6, -6);
        ctx.moveTo(3, -3); ctx.lineTo(4, -7);
        ctx.stroke();
        const shellColors = ['#d97706', '#92400e', '#78350f'];
        ctx.fillStyle = shellColors[variant % 3];
        ctx.beginPath();
        ctx.arc(-2, -6, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.arc(-2, -6, 3, 0, Math.PI);
        ctx.stroke();
    }

    private drawBulletCase(ctx: CanvasRenderingContext2D, variant: number): void {
        ctx.save();
        ctx.rotate(Math.PI / 4 + variant);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-6, -2, 12, 4);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(4, -2.5, 2, 5);
        ctx.fillStyle = '#000';
        ctx.fillRect(-6, -1.5, 1, 3);
        ctx.restore();
    }

    private drawEnergyCell(ctx: CanvasRenderingContext2D, variant: number): void {
        ctx.fillStyle = '#334155';
        ctx.fillRect(-5, -12, 10, 12);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-2, -14, 4, 2);
        const colors = ['#00fff7', '#ff00ff', '#39ff14'];
        ctx.fillStyle = colors[variant % 3];
        ctx.fillRect(-5, -6, 10, 2);
        ctx.strokeStyle = colors[variant % 3];
        ctx.lineWidth = 1;
        ctx.shadowBlur = 5;
        ctx.shadowColor = colors[variant % 3];
        ctx.strokeRect(-5, -12, 10, 12);
        ctx.shadowBlur = 0;
    }
}

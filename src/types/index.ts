/**
 * Core type definitions for Flappy Cyber game
 */

export type DashControlType = 'touch' | 'button_left' | 'button_right';

export interface GameConfig {
    speed: number;
    gravity: number;
    jump: number;
    pipeGap: number;
    bgmVolume: number;
    sfxVolume: number;
    bgmEnabled: boolean;
    sfxEnabled: boolean;
    pipeSpacing: number;
    dashControl: DashControlType;
    showFPS: boolean;
    showBackgroundDetails: boolean;
    showGroundDetails: boolean;
}

export interface StageDefinition {
    score: number;
    pipeColor: string;
    skyColor: string;
    groundColor: string;
    pipeStyle: string;
    decorations: string;
    pipePattern?: string; // Optional for compatibility / new feature
}

export interface MapDefinition {
    id: string;
    name: string;
    bgm: string;
    stages: StageDefinition[];
}

export interface PlayerData {
    eggs: number;
    feathers: number;
    ownedSkins: string[];
    equippedSkin: string;
    highScore?: number;
    classicHighScore?: number;
    equippedBoostId?: string;
    boostRemainingMeters?: number;
    inventoryBoosts: { [key: string]: number };
    maxDistance?: number;
    mapHighScores?: { [key: string]: number };
    mapMaxDistances?: { [key: string]: number };
    mapTotalEggs?: { [key: string]: number };
}

export interface Particle {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
    text?: string;
}

export interface Crack {
    relY: number; // Y position relative to the top/bottom boundary
    relX?: number; // X position relative to the pipe start
    side: 'left' | 'right' | 'top' | 'bottom';
    seed: number;
}

export interface Pipe {
    x: number;
    top: number;
    w: number;
    passed: boolean;
    seed: number;
    // Data-driven mechanics
    mechanic?: string;    // Tên hiệu ứng (ví dụ: 'falling', 'pixelate', 'hologram'...)
    animTimer?: number;   // Timer dùng chung cho mọi hiệu ứng
    mechanicState?: any;  // Dữ liệu phụ trợ nếu cần (vận tốc, vị trí ban đầu...)
    cracks?: Crack[];
}

export interface Egg {
    x: number;
    y: number;
    r: number;
    collected: boolean;
    wobble: number;
    isBag?: boolean;
    bagLevel?: number;
    bagValue?: number;
    isFeather?: boolean;
}

export interface GroundEnemy {
    type: 'shroomy' | 'shell' | 'dart_bullet';
    x: number;
    y: number;
    vy?: number; // Vertical velocity for falling enemies
    w: number;
    h: number;
    scaleX: number;
    scaleY: number;
    color: string;
    crawlingSpeed: number;
    animFrame: number;
    dead: boolean;
    variant?: string; // This holds the "X-X" part (e.g. 'neon-blue', 'magma-v1')
}

export interface SkinDefinition {
    id: string;
    name: string;
    price: number;
    description: string;
    features: string[];
    drawFunction: (
        ctx: CanvasRenderingContext2D,
        bird: BirdState,
        isDashing: boolean,
        frames: number
    ) => void;
}

export interface BirdState {
    x: number;
    y: number;
    speed: number;
    radius: number;
    rotation: number;
    energy: number;
    isDashing: boolean;
    isStunned: boolean;
    wingAngle: number;
    stabilizeTimer: number;
    invulnerableTimer: number;
    // Boost State Extension
    energyType?: string;
    energyRemaining?: number;
    energyCapacity?: number;
    dashCooldownTimer?: number;
    currentDashSequenceMeters?: number;
}

export interface BundleDefinition {
    id: string;
    name: string;
    description: string;
    price: number;
    skinIds: string[];
    category: string; // e.g. 'Pigeon', 'Shark'
}

export type WeatherType = 'normal' | 'light_rain' | 'heavy_rain' | 'gloomy';

export type GameState = 'SPLASH' | 'START' | 'PLAYING' | 'PAUSED' | 'DYING' | 'GAMEOVER';

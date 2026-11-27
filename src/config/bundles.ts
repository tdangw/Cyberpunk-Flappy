import type { BundleDefinition } from '../types';

function createSkinBundle(baseId: string, baseName: string, category: string, individualPrice: number): BundleDefinition {
    return {
        id: `bundle-${baseId}`,
        name: baseName.toUpperCase(),
        description: `Complete collection of all 5 color variations for ${baseName}. Elite tactical set.`,
        price: Math.floor(individualPrice * 5 * 0.8), // 20% discount
        skinIds: [0, 1, 2, 3, 4].map(i => `${baseId}-${i}`),
        category: category
    };
}

export const BUNDLES: BundleDefinition[] = [
    createSkinBundle('pigeon', 'Cyber Pigeon', 'recon', 600),
    createSkinBundle('sphere', 'Neon Sphere', 'magnetic', 500),
    createSkinBundle('shark', 'Cyber Shark', 'predator', 700),
    createSkinBundle('butterfly', 'Cyber Butterfly', 'stealth', 800),
    createSkinBundle('chicken', 'Sky Pecker', 'avian', 900),
    createSkinBundle('fish', 'Deep-Net Fish', 'aquatic', 1000),
    createSkinBundle('chimera', 'Cyber Chimera', 'experimental', 1100),
    createSkinBundle('whale', 'Plasma Whale', 'colossal', 1200),
    createSkinBundle('phoenix', 'Cyber Phoenix', 'legendary', 1300),
    createSkinBundle('dragonfly', 'Neon Dragonfly', 'interceptor', 1400),
    createSkinBundle('bee', 'Cyber Bee', 'swarm', 1500),
    createSkinBundle('flappy', 'Retro Flappy', 'classic', 1600),
    createSkinBundle('jellyfish', 'Plasma Jelly', 'fluid', 1700),
    createSkinBundle('duck', 'Cyber Duck', 'waterfowl', 1800),
    createSkinBundle('beetle', 'Iron Beetle', 'armored', 1900),
    createSkinBundle('clownfish', 'Neon Clown', 'reef', 2000),
    createSkinBundle('swordsurfer', 'Cyber Blade Walker', 'legendary', 2100),
    createSkinBundle('reaper', 'Phantom Reaper', 'grim', 2200),
    createSkinBundle('lancer', 'Plasma Lancer', 'elite', 2300),
    createSkinBundle('samurai', 'Void Samurai', 'swift', 2400),
];

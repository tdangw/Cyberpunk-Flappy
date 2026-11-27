
export interface BoostDefinition {
    id: string;
    name: string;
    description: string;
    capacity: number; // in meters
    price: number;
    rechargeRate?: number; // meters per second (only for level 0)
}

export const BOOSTS: BoostDefinition[] = [
    {
        id: 'energy_default',
        name: 'Energy C-0',
        description: 'Auto-recharging cell. 10m max, 30s recovery.',
        capacity: 10,
        price: 0,
        rechargeRate: 0.333
    },
    {
        id: 'energy_lvl_1',
        name: 'Energy C-1',
        description: 'Pure Flux core. 30m total dash.',
        capacity: 30,
        price: 40, // ~13 * 3
    },
    {
        id: 'energy_lvl_2',
        name: 'Energy C-2',
        description: 'Verdant pulse cell. 80m total dash.',
        capacity: 80,
        price: 90, // 30 * 3
    },
    {
        id: 'energy_lvl_3',
        name: 'Energy C-3',
        description: 'Deep Blue capacitor. 150m total dash.',
        capacity: 150,
        price: 150, // 50 * 3
    },
    {
        id: 'energy_lvl_4',
        name: 'Energy C-4',
        description: 'Violet surge drive. 300m total dash.',
        capacity: 300,
        price: 265, // ~88 * 3
    },
    {
        id: 'energy_lvl_5',
        name: 'Energy C-5',
        description: 'Solar Flare battery. 500m total dash.',
        capacity: 500,
        price: 420, // ~138 * 3
    },
    {
        id: 'energy_lvl_6',
        name: 'Energy C-6',
        description: 'Ruby Laser cell. 800m total dash.',
        capacity: 800,
        price: 600, // 200 * 3
    },
    {
        id: 'energy_lvl_7',
        name: 'Energy C-7',
        description: 'Golden Star core. 1200m total dash.',
        capacity: 1200,
        price: 825, // 275 * 3
    },
    {
        id: 'energy_lvl_8',
        name: 'Energy C-8',
        description: 'Cyan Abyss engine. 2000m total dash.',
        capacity: 2000,
        price: 1500, // 500 * 3
    },
    {
        id: 'energy_lvl_9',
        name: 'Energy C-9',
        description: 'Void Matter storage. 3500m total dash.',
        capacity: 3500,
        price: 3000,
    },
    {
        id: 'energy_lvl_10',
        name: 'Energy C-10',
        description: 'Prismatic Singularity. 5000m total dash.',
        capacity: 5000,
        price: 6000,
    }
];

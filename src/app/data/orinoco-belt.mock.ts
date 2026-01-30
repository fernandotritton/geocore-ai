/**
 * Mock data generator for Orinoco Belt petroleum assets
 * Generates realistic data for the 4 main blocks: Boyacá, Junín, Ayacucho, Carabobo
 */

import { OilAsset, BlockName } from '../models/oil-asset.model';

interface BlockZone {
    center: [number, number]; // [Longitude, Latitude]
    spread: number;           // Geographic dispersion in degrees
}

/**
 * Approximate centers of the main Orinoco Belt blocks
 * Based on real geographic locations in Venezuela
 */
const ORINOCO_BLOCKS: Record<BlockName, BlockZone> = {
    'Boyacá': { center: [-66.5, 8.5], spread: 0.4 },   // Western block
    'Junín': { center: [-64.8, 8.6], spread: 0.5 },    // Central-west
    'Ayacucho': { center: [-63.9, 8.4], spread: 0.4 }, // Central-east
    'Carabobo': { center: [-62.5, 8.8], spread: 0.3 }  // Eastern block
};

/**
 * Generates realistic petroleum asset data for the Orinoco Belt
 * @param count Number of assets to generate (default: 200)
 * @returns Array of OilAsset objects
 */
export function generateOrinocoData(count: number = 200): OilAsset[] {
    const assets: OilAsset[] = [];
    const blockKeys = Object.keys(ORINOCO_BLOCKS) as BlockName[];

    for (let i = 0; i < count; i++) {
        // Select random block (weighted towards Junín and Carabobo - more active)
        const rand = Math.random();
        let currentBlock: BlockName;

        if (rand < 0.15) currentBlock = 'Boyacá';
        else if (rand < 0.45) currentBlock = 'Junín';     // 30% - high activity
        else if (rand < 0.65) currentBlock = 'Ayacucho';  // 20%
        else currentBlock = 'Carabobo';                   // 35% - highest activity

        const zone = ORINOCO_BLOCKS[currentBlock];

        // Generate geographic clustering (realistic well distribution)
        const lng = zone.center[0] + (Math.random() - 0.5) * zone.spread;
        const lat = zone.center[1] + (Math.random() - 0.5) * zone.spread;

        // Simulate legacy UTM coordinates (typical for Venezuelan oil data)
        const rawEasting = 400000 + Math.random() * 50000;
        const rawNorthing = 900000 + Math.random() * 50000;

        // Orinoco Belt characteristics: Heavy and Extra-Heavy crude
        const api = 8 + Math.random() * 10; // API gravity: 8-18 (extrapesado a pesado)

        // Water cut varies - mature wells have higher water production
        const isMature = Math.random() > 0.6;
        const waterCut = isMature
            ? 60 + Math.random() * 30  // Mature wells: 60-90%
            : 10 + Math.random() * 20; // Newer wells: 10-30%

        // Well status distribution
        let status: 'active' | 'maintenance' | 'abandoned' | 'exploration';
        const statusRand = Math.random();
        if (statusRand < 0.70) status = 'active';
        else if (statusRand < 0.85) status = 'maintenance';
        else if (statusRand < 0.95) status = 'exploration';
        else status = 'abandoned';

        assets.push({
            id: `FPO-${currentBlock.substring(0, 2).toUpperCase()}-${1000 + i}`,
            name: `Pozo ${currentBlock} ZF-${i + 1}`,
            block: currentBlock,
            coordinates: [lng, lat],
            status,
            originalCoordinates: {
                x: rawEasting,
                y: rawNorthing,
                crs: 'PSAD56' // Legacy PDVSA coordinate system
            },
            metrics: {
                depth_ft: 3500 + Math.random() * 2000,  // Orinoco wells: 3500-5500 ft
                api_gravity: parseFloat(api.toFixed(1)),
                water_cut: parseFloat(waterCut.toFixed(1)),
                pressure_psi: 1200 + Math.random() * 800 // 1200-2000 PSI
            }
        });
    }

    return assets;
}

/**
 * Pre-generated dataset for immediate use
 */
export const ORINOCO_ASSETS = generateOrinocoData(200);

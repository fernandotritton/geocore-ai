/**
 * Data models for Oil & Gas petroleum assets in the Orinoco Belt
 * Represents wells, platforms, and related infrastructure
 */

export type BlockName = 'Boyacá' | 'Junín' | 'Ayacucho' | 'Carabobo';
export type AssetStatus = 'active' | 'maintenance' | 'abandoned' | 'exploration';

export interface GeoCoordinate {
  lat: number;
  lng: number;
  zoom: number;
}

export interface LegacyCoordinates {
  x: number;  // Easting (UTM)
  y: number;  // Northing (UTM)
  crs: string; // Coordinate Reference System (e.g., 'PSAD56', 'EPSG:24818')
}

export interface PetroleumMetrics {
  depth_ft: number;        // Well depth in feet
  api_gravity: number;     // API gravity (heavy crude: 8-22, light crude: >31)
  water_cut: number;       // Percentage of water in production (0-100)
  pressure_psi: number;    // Reservoir pressure in PSI
}

export interface OilAsset {
  id: string;
  name: string;
  block: BlockName;
  coordinates: [number, number]; // [Longitude, Latitude] in WGS84
  originalCoordinates?: LegacyCoordinates; // Legacy data for conversion demo
  status: AssetStatus;
  metrics: PetroleumMetrics;
}

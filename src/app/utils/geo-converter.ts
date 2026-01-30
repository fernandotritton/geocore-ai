/**
 * Geospatial Coordinate Conversion Utility
 * Handles transformation between legacy PDVSA coordinate systems and modern web standards
 */

import proj4 from 'proj4';

/**
 * Utility class for Coordinate Reference Systems (CRS) conversions
 * Demonstrates enterprise-level GIS knowledge for Oil & Gas applications
 */
export class GeoConverter {

    /**
     * PSAD56 (Provisional South American Datum 1956) definition for Venezuela
     * Used historically by PDVSA for oil field mapping
     * 
     * Datum shift parameters (towgs84) are specific to Venezuela:
     * Delta X: -270.933, Delta Y: 115.599, Delta Z: -360.226
     */
    private static readonly PSAD56_VENEZUELA_DEF = `
    +proj=utm +zone=19 +south 
    +ellps=intl 
    +towgs84=-270.933,115.599,-360.226,0,0,0,0 
    +units=m +no_defs
  `.replace(/\s+/g, ' ').trim();

    private static readonly WGS84_DEF = 'EPSG:4326';
    private static readonly PSAD56_KEY = 'PSAD56-VEN';

    /**
     * Converts legacy PDVSA coordinates (PSAD56 UTM) to modern web coordinates (WGS84)
     * 
     * This method demonstrates the ability to handle real-world data migration challenges
     * in the Oil & Gas industry, where decades-old drilling records must be visualized
     * on modern web maps.
     * 
     * @param easting X coordinate (meters, UTM)
     * @param northing Y coordinate (meters, UTM)
     * @returns [Longitude, Latitude] in WGS84 decimal degrees
     */
    static fromLegacyToWeb(easting: number, northing: number): [number, number] {
        try {
            // Register PSAD56 projection if not already defined
            if (!proj4.defs(this.PSAD56_KEY)) {
                proj4.defs(this.PSAD56_KEY, this.PSAD56_VENEZUELA_DEF);
            }

            // Perform the transformation
            const result = proj4(this.PSAD56_KEY, this.WGS84_DEF, [easting, northing]);

            return [result[0], result[1]]; // [Longitude, Latitude]
        } catch (error) {
            console.error('❌ Coordinate transformation error:', error);
            // Fallback to safe default (center of Venezuela)
            return [-66.0, 8.0];
        }
    }

    /**
     * Validates if coordinates are within the Orinoco Belt region
     * @param lng Longitude
     * @param lat Latitude
     * @returns true if within valid bounds
     */
    static isValidOrinocoCoordinate(lng: number, lat: number): boolean {
        // Orinoco Belt approximate bounds
        return lng >= -67 && lng <= -62 && lat >= 7.5 && lat <= 9.5;
    }
}

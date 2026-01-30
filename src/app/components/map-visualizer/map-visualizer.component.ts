/**
 * MapVisualizerComponent - 3D Geospatial Visualization with Deck.gl
 * High-performance WebGL rendering of petroleum assets
 */

import {
    Component,
    ElementRef,
    ViewChild,
    AfterViewInit,
    Input,
    OnChanges,
    SimpleChanges,
    OnDestroy
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Deck } from '@deck.gl/core';
import { GeoJsonLayer } from '@deck.gl/layers';
import type { MapFilter } from '../../models/ai-types.model';
import type { OilAsset } from '../../models/oil-asset.model';

@Component({
    selector: 'app-map-visualizer',
    standalone: true,
    imports: [DecimalPipe],
    template: `
    <div #mapContainer class="map-container">
      <canvas #deckCanvas class="deck-canvas"></canvas>
      
      <!-- Asset info tooltip (shown on hover/click) -->
      @if (selectedAsset) {
        <div class="asset-info" [style.left.px]="tooltipX" [style.top.px]="tooltipY">
          <h4>{{ selectedAsset.name }}</h4>
          <div class="info-row">
            <span class="label">Bloque:</span>
            <span class="value">{{ selectedAsset.block }}</span>
          </div>
          <div class="info-row">
            <span class="label">API Gravity:</span>
            <span class="value">{{ selectedAsset.metrics.api_gravity }}°</span>
          </div>
          <div class="info-row">
            <span class="label">Profundidad:</span>
            <span class="value">{{ selectedAsset.metrics.depth_ft | number:'1.0-0' }} ft</span>
          </div>
          <div class="info-row">
            <span class="label">Presión:</span>
            <span class="value">{{ selectedAsset.metrics.pressure_psi | number:'1.0-0' }} PSI</span>
          </div>
          <div class="info-row">
            <span class="label">Corte de Agua:</span>
            <span class="value">{{ selectedAsset.metrics.water_cut | number:'1.1-1' }}%</span>
          </div>
          <div class="info-row status-{{ selectedAsset.status }}">
            <span class="label">Estado:</span>
            <span class="value">{{ getStatusLabel(selectedAsset.status) }}</span>
          </div>
        </div>
      }
    </div>
  `,
    styles: [`
    .map-container {
      position: relative;
      width: 100%;
      height: 100vh;
      background: #0a0e27;
      overflow: hidden;
    }

    .deck-canvas {
      width: 100%;
      height: 100%;
    }

    .asset-info {
      position: absolute;
      background: rgba(10, 14, 39, 0.95);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 8px;
      padding: 12px 16px;
      color: #fff;
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 13px;
      pointer-events: none;
      z-index: 10;
      min-width: 220px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
    }

    .asset-info h4 {
      margin: 0 0 8px 0;
      font-size: 14px;
      color: #00d4ff;
      font-weight: 600;
    }

    .info-row {
      display: flex;
      justify-content: space-between;
      margin: 4px 0;
      gap: 12px;
    }

    .info-row .label {
      color: #888;
      font-weight: 500;
    }

    .info-row .value {
      color: #fff;
      font-weight: 600;
    }

    .info-row.status-active .value { color: #00ff88; }
    .info-row.status-maintenance .value { color: #ffaa00; }
    .info-row.status-exploration .value { color: #00aaff; }
    .info-row.status-abandoned .value { color: #ff4444; }
  `]
})
export class MapVisualizerComponent implements AfterViewInit, OnChanges, OnDestroy {
    @ViewChild('deckCanvas', { static: false }) deckCanvas!: ElementRef<HTMLCanvasElement>;
    @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef<HTMLDivElement>;

    @Input() assetData: OilAsset[] = [];
    @Input() viewState?: { lat: number; lng: number; zoom: number };
    @Input() filterCriteria?: MapFilter | null;

    private deck?: Deck;
    selectedAsset: OilAsset | null = null;
    tooltipX = 0;
    tooltipY = 0;

    ngAfterViewInit(): void {
        this.initializeDeck();
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (this.deck) {
            if (changes['viewState'] && changes['viewState'].currentValue) {
                this.updateViewState();
            }
            if (changes['assetData'] || changes['filterCriteria']) {
                this.updateLayers();
            }
        }
    }

    ngOnDestroy(): void {
        if (this.deck) {
            this.deck.finalize();
        }
    }

    private initializeDeck(): void {
        this.deck = new Deck({
            canvas: this.deckCanvas.nativeElement,
            initialViewState: {
                longitude: this.viewState?.lng || -64.5,
                latitude: this.viewState?.lat || 8.6,
                zoom: this.viewState?.zoom || 7,
                pitch: 45,  // 3D tilt
                bearing: 0
            },
            controller: true, // Enable pan/zoom/rotate
            layers: []
        });

        this.updateLayers();
    }

    private updateViewState(): void {
        if (!this.deck || !this.viewState) return;

        this.deck.setProps({
            initialViewState: {
                longitude: this.viewState.lng,
                latitude: this.viewState.lat,
                zoom: this.viewState.zoom,
                pitch: 45,
                bearing: 0,
                transitionDuration: 1000,
                transitionInterpolator: undefined
            }
        });
    }

    private updateLayers(): void {
        if (!this.deck) return;

        // Apply filter if provided
        const filteredData = this.filterCriteria
            ? this.applyFilter(this.assetData, this.filterCriteria)
            : this.assetData;

        // Convert to GeoJSON format
        const geoJsonData = {
            type: 'FeatureCollection' as const,
            features: filteredData.map(asset => ({
                type: 'Feature' as const,
                geometry: {
                    type: 'Point' as const,
                    coordinates: asset.coordinates
                },
                properties: { ...asset }
            }))
        };

        const layer = new GeoJsonLayer({
            id: 'oil-wells-layer',
            data: geoJsonData,
            filled: true,
            extruded: true,
            wireframe: false,

            // Styling based on petroleum properties
            getFillColor: (d: any) => this.getColorByAPI(d.properties.metrics.api_gravity),
            getLineColor: [255, 255, 255, 60],
            getElevation: (d: any) => d.properties.metrics.pressure_psi, // 3D height based on pressure

            // Point size
            pointRadiusMinPixels: 5,
            pointRadiusMaxPixels: 20,
            getPointRadius: 100,

            // Interactivity
            pickable: true,
            autoHighlight: true,
            highlightColor: [0, 212, 255, 200],

            // Hover/Click events
            onClick: (info: any) => this.handleAssetClick(info),
            onHover: (info: any) => this.handleAssetHover(info)
        });

        this.deck.setProps({ layers: [layer] });
    }

    /**
     * Color coding by API Gravity (petroleum density)
     * Heavy crude (low API) = Dark colors
     * Light crude (high API) = Bright colors
     */
    private getColorByAPI(api: number): [number, number, number, number] {
        if (api < 10) {
            // Extra-heavy crude (typical of Orinoco): Almost black
            return [20, 20, 20, 255];
        } else if (api < 16) {
            // Heavy crude: Dark brown
            return [101, 67, 33, 255];
        } else if (api < 22) {
            // Medium crude: Brown-gold
            return [139, 90, 43, 255];
        } else {
            // Light crude (rare in Orinoco): Gold
            return [255, 215, 0, 255];
        }
    }

    private applyFilter(data: OilAsset[], filter: MapFilter): OilAsset[] {
        return data.filter(asset => {
            const value = this.getNestedProperty(asset, filter.property);

            switch (filter.operator) {
                case 'EQUALS':
                    return value === filter.value;
                case 'GREATER_THAN':
                    return value > filter.value;
                case 'LESS_THAN':
                    return value < filter.value;
                case 'CONTAINS':
                    return String(value).toLowerCase().includes(String(filter.value).toLowerCase());
                default:
                    return true;
            }
        });
    }

    private getNestedProperty(obj: any, path: string): any {
        return path.split('.').reduce((current, key) => current?.[key], obj);
    }

    private handleAssetClick(info: any): void {
        if (info.object) {
            console.log('🔍 Asset clicked:', info.object.properties);
        }
    }

    private handleAssetHover(info: any): void {
        if (info.object && info.x && info.y) {
            this.selectedAsset = info.object.properties;
            this.tooltipX = info.x + 10;
            this.tooltipY = info.y + 10;
        } else {
            this.selectedAsset = null;
        }
    }

    getStatusLabel(status: string): string {
        const labels: Record<string, string> = {
            'active': 'Activo',
            'maintenance': 'Mantenimiento',
            'exploration': 'Exploración',
            'abandoned': 'Abandonado'
        };
        return labels[status] || status;
    }
}

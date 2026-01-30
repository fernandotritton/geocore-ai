/**
 * SmartMapComponent - Main Integration Component
 * Combines AI chat interface with 3D geospatial visualization
 * Uses Angular Signals for reactive state management
 */

import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MapVisualizerComponent } from '../map-visualizer/map-visualizer.component';
import { GeoAiService } from '../../services/geo-ai.service';
import { ORINOCO_ASSETS } from '../../data/orinoco-belt.mock';
import type { GeoCoordinate } from '../../models/oil-asset.model';
import type { MapFilter } from '../../models/ai-types.model';

@Component({
    selector: 'app-smart-map',
    standalone: true,
    imports: [CommonModule, MapVisualizerComponent],
    template: `
    <div class="smart-map-container">
      <!-- AI Chat Interface (Floating Overlay) -->
      <div class="ai-overlay">
        <div class="chat-box">
          <div class="chat-header">
            <div class="status-indicator" [class.active]="!isThinking()"></div>
            <h3>GeoCore AI</h3>
            <span class="subtitle">Asistente Geoespacial</span>
          </div>

          @if (isThinking()) {
            <div class="typing-indicator">
              <span></span><span></span><span></span>
              <p>Procesando consulta...</p>
            </div>
          }

          <div class="ai-message">
            <div class="message-icon">🤖</div>
            <div class="message-content">{{ aiMessage() }}</div>
          </div>
          
          <input
            #queryInput
            (keyup.enter)="askAi(queryInput.value); queryInput.value=''"
            placeholder="Pregunta algo (ej: 'Mostrar pozos en Carabobo')"
            class="glass-input"
            [disabled]="isThinking()"
          />

          <!-- Quick Action Buttons -->
          <div class="quick-actions">
            <button (click)="quickQuery('Mostrar Bloque Carabobo')" class="quick-btn">
              📍 Carabobo
            </button>
            <button (click)="quickQuery('Crudo pesado')" class="quick-btn">
              🛢️ Pesado
            </button>
            <button (click)="quickQuery('Alto corte de agua')" class="quick-btn">
              💧 Agua
            </button>
            <button (click)="quickQuery('Reset')" class="quick-btn">
              🔄 Reset
            </button>
          </div>
        </div>

        <!-- Stats Panel -->
        <div class="stats-panel">
          <div class="stat-item">
            <span class="stat-label">Total Pozos</span>
            <span class="stat-value">{{ totalAssets() }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Visibles</span>
            <span class="stat-value">{{ visibleAssets() }}</span>
          </div>
          @if (activeFilter()) {
            <div class="filter-badge">
              🔍 Filtro activo
            </div>
          }
        </div>
      </div>

      <!-- 3D Map Visualization -->
      <app-map-visualizer
        [assetData]="assetData"
        [viewState]="currentView()"
        [filterCriteria]="activeFilter()"
      ></app-map-visualizer>

      <!-- Branding -->
      <div class="branding">
        <h1>GeoCore AI</h1>
        <p>Orinoco Belt Intelligence Platform</p>
      </div>
    </div>
  `,
    styles: [`
    .smart-map-container {
      position: relative;
      width: 100%;
      height: 100vh;
      overflow: hidden;
    }

    /* AI Overlay */
    .ai-overlay {
      position: absolute;
      top: 20px;
      left: 20px;
      z-index: 100;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .chat-box {
      background: rgba(10, 14, 39, 0.92);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(0, 212, 255, 0.25);
      border-radius: 12px;
      padding: 20px;
      width: 380px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    }

    .chat-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 16px;
      padding-bottom: 12px;
      border-bottom: 1px solid rgba(0, 212, 255, 0.2);
    }

    .status-indicator {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: #ff4444;
      box-shadow: 0 0 8px rgba(255, 68, 68, 0.6);
    }

    .status-indicator.active {
      background: #00ff88;
      box-shadow: 0 0 8px rgba(0, 255, 136, 0.6);
    }

    .chat-header h3 {
      margin: 0;
      color: #00d4ff;
      font-size: 18px;
      font-weight: 600;
    }

    .chat-header .subtitle {
      margin-left: auto;
      color: #888;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .typing-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      color: #00d4ff;
    }

    .typing-indicator span {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #00d4ff;
      animation: typing 1.4s infinite;
    }

    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes typing {
      0%, 60%, 100% { transform: translateY(0); opacity: 0.7; }
      30% { transform: translateY(-8px); opacity: 1; }
    }

    .typing-indicator p {
      margin: 0;
      font-size: 12px;
    }

    .ai-message {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
      padding: 12px;
      background: rgba(0, 212, 255, 0.05);
      border-radius: 8px;
      border-left: 3px solid #00d4ff;
    }

    .message-icon {
      font-size: 24px;
      flex-shrink: 0;
    }

    .message-content {
      color: #ddd;
      line-height: 1.6;
      font-size: 14px;
      white-space: pre-line;
    }

    .glass-input {
      width: 100%;
      padding: 12px 16px;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 8px;
      color: #fff;
      font-size: 14px;
      outline: none;
      transition: all 0.3s ease;
    }

    .glass-input:focus {
      background: rgba(255, 255, 255, 0.12);
      border-color: #00d4ff;
      box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.1);
    }

    .glass-input:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .glass-input::placeholder {
      color: #888;
    }

    /* Quick Actions */
    .quick-actions {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
      margin-top: 12px;
    }

    .quick-btn {
      padding: 8px 12px;
      background: rgba(0, 212, 255, 0.1);
      border: 1px solid rgba(0, 212, 255, 0.3);
      border-radius: 6px;
      color: #00d4ff;
      font-size: 12px;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .quick-btn:hover {
      background: rgba(0, 212, 255, 0.2);
      transform: translateY(-1px);
    }

    /* Stats Panel */
    .stats-panel {
      background: rgba(10, 14, 39, 0.92);
      backdrop-filter: blur(12px);
      border: 1px solid rgba(0, 212, 255, 0.25);
      border-radius: 12px;
      padding: 16px;
      display: flex;
      gap: 24px;
      align-items: center;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .stat-label {
      color: #888;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    .stat-value {
      color: #00d4ff;
      font-size: 24px;
      font-weight: 700;
    }

    .filter-badge {
      padding: 6px 12px;
      background: rgba(255, 170, 0, 0.2);
      border: 1px solid rgba(255, 170, 0, 0.4);
      border-radius: 6px;
      color: #ffaa00;
      font-size: 11px;
      font-weight: 600;
    }

    /* Branding */
    .branding {
      position: absolute;
      bottom: 30px;
      right: 30px;
      text-align: right;
      z-index: 10;
      color: rgba(255, 255, 255, 0.4);
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.8);
    }

    .branding h1 {
      margin: 0;
      font-size: 32px;
      font-weight: 700;
      background: linear-gradient(135deg, #00d4ff, #0088ff);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .branding p {
      margin: 4px 0 0 0;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }
  `]
})
export class SmartMapComponent {
    private aiService = inject(GeoAiService);

    // Angular Signals for reactive state management
    aiMessage = signal<string>("¡Bienvenido a GeoCore AI! Soy tu asistente para analizar la Faja Petrolífera del Orinoco. Prueba preguntas como 'Mostrar Bloque Carabobo' o 'Pozos con alto corte de agua'.");
    isThinking = signal<boolean>(false);

    // Map state
    currentView = signal<GeoCoordinate>({ lat: 8.6, lng: -64.5, zoom: 7 });
    activeFilter = signal<MapFilter | null>(null);

    // Data
    assetData = ORINOCO_ASSETS;
    totalAssets = signal<number>(ORINOCO_ASSETS.length);
    visibleAssets = signal<number>(ORINOCO_ASSETS.length);

    /**
     * Process user's natural language query
     */
    askAi(query: string): void {
        if (!query.trim()) return;

        console.log('💬 User query:', query);
        this.isThinking.set(true);

        this.aiService.processUserQuery(query).subscribe({
            next: (response) => {
                this.isThinking.set(false);
                this.aiMessage.set(response.message);

                // Execute map action (Agentic Workflow)
                this.executeMapAction(response);
            },
            error: (err) => {
                this.isThinking.set(false);
                this.aiMessage.set('Error procesando consulta. Intenta de nuevo.');
                console.error('AI Service Error:', err);
            }
        });
    }

    /**
     * Quick action buttons
     */
    quickQuery(query: string): void {
        this.askAi(query);
    }

    /**
     * Tool Orchestration - Execute AI command
     * This is the core of the "Agentic Workflow" pattern
     */
    private executeMapAction(response: any): void {
        switch (response.actionType) {
            case 'FLY_TO':
                if (response.targetView) {
                    this.currentView.set(response.targetView);
                }
                if (response.filter) {
                    this.activeFilter.set(response.filter);
                    this.updateVisibleCount();
                }
                break;

            case 'FILTER_DATA':
                this.activeFilter.set(response.filter);
                this.updateVisibleCount();
                if (response.targetView) {
                    this.currentView.set(response.targetView);
                }
                break;

            case 'RESET_VIEW':
                this.activeFilter.set(null);
                this.visibleAssets.set(this.totalAssets());
                if (response.targetView) {
                    this.currentView.set(response.targetView);
                }
                break;

            case 'NONE':
                // Conversational response only, no map action
                break;
        }
    }

    /**
     * Update visible asset count after filtering
     */
    private updateVisibleCount(): void {
        const filter = this.activeFilter();
        if (!filter) {
            this.visibleAssets.set(this.totalAssets());
            return;
        }

        const filtered = this.assetData.filter(asset => {
            const value = this.getNestedProperty(asset, filter.property);

            switch (filter.operator) {
                case 'EQUALS':
                    return value === filter.value;
                case 'GREATER_THAN':
                    return value > filter.value;
                case 'LESS_THAN':
                    return value < filter.value;
                default:
                    return true;
            }
        });

        this.visibleAssets.set(filtered.length);
    }

    private getNestedProperty(obj: any, path: string): any {
        return path.split('.').reduce((current, key) => current?.[key], obj);
    }
}

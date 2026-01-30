/**
 * GeoAI Service - Agentic AI for Geospatial Queries
 * Simulates an intelligent agent that understands Oil & Gas domain language
 * and translates natural language to map actions
 */

import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { AgentResponse } from '../models/ai-types.model';

@Injectable({
    providedIn: 'root'
})
export class GeoAiService {

    /**
     * Processes natural language queries and returns structured map commands
     * 
     * In a production system, this would call a backend with GPT-4/Claude + RAG
     * For this demo, we simulate intelligent intent recognition
     * 
     * @param query User's natural language question
     * @returns Observable with structured AI response
     */
    processUserQuery(query: string): Observable<AgentResponse> {
        console.log(`🧠 AI Processing: "${query}"`);

        const lowerQuery = query.toLowerCase();
        let response: AgentResponse;

        // SCENARIO 1: Block Navigation (Geographic queries)
        if (this.containsAny(lowerQuery, ['carabobo', 'monagas', 'oriente'])) {
            response = {
                message: "Navegando al Bloque Carabobo (región oriental). Resaltando proyectos de Empresas Mixtas.",
                actionType: 'FLY_TO',
                targetView: { lat: 8.8, lng: -62.5, zoom: 9 }
            };
        }
        else if (this.containsAny(lowerQuery, ['boyacá', 'boyaca', 'occidental'])) {
            response = {
                message: "Mostrando el Bloque Boyacá (región occidental de la Faja).",
                actionType: 'FLY_TO',
                targetView: { lat: 8.5, lng: -66.5, zoom: 9 }
            };
        }
        else if (this.containsAny(lowerQuery, ['junín', 'junin'])) {
            response = {
                message: "Volando al Bloque Junín. Este es uno de los bloques más activos de la Faja.",
                actionType: 'FLY_TO',
                targetView: { lat: 8.6, lng: -64.8, zoom: 9 }
            };
        }
        else if (this.containsAny(lowerQuery, ['ayacucho'])) {
            response = {
                message: "Centrando vista en el Bloque Ayacucho.",
                actionType: 'FLY_TO',
                targetView: { lat: 8.4, lng: -63.9, zoom: 9 }
            };
        }

        // SCENARIO 2: Crude Type Filtering (API Gravity)
        else if (this.containsAny(lowerQuery, ['pesado', 'heavy', 'extrapesado', 'extra-heavy'])) {
            response = {
                message: "Filtrando crudos extrapesados (API < 10°), típicos de la Faja del Orinoco.",
                actionType: 'FILTER_DATA',
                filter: { property: 'metrics.api_gravity', value: 10, operator: 'LESS_THAN' }
            };
        }
        else if (this.containsAny(lowerQuery, ['liviano', 'light', 'ligero'])) {
            response = {
                message: "Mostrando pozos con crudo de mayor gravedad API (> 15°). Nota: Son escasos en la FPO.",
                actionType: 'FILTER_DATA',
                filter: { property: 'metrics.api_gravity', value: 15, operator: 'GREATER_THAN' }
            };
        }

        // SCENARIO 3: Operational Status
        else if (this.containsAny(lowerQuery, ['activo', 'active', 'producing', 'produciendo'])) {
            response = {
                message: "Filtrando visualización: Mostrando solo pozos activos en producción.",
                actionType: 'FILTER_DATA',
                filter: { property: 'status', value: 'active', operator: 'EQUALS' }
            };
        }
        else if (this.containsAny(lowerQuery, ['mantenimiento', 'maintenance'])) {
            response = {
                message: "Mostrando pozos en mantenimiento. Estos requieren atención operacional.",
                actionType: 'FILTER_DATA',
                filter: { property: 'status', value: 'maintenance', operator: 'EQUALS' }
            };
        }

        // SCENARIO 4: Water Cut (Critical operational metric)
        else if (this.containsAny(lowerQuery, ['agua', 'water', 'corte', 'cut'])) {
            response = {
                message: "⚠️ Alerta: Mostrando pozos con corte de agua crítico (>80%). Requieren inyección de vapor o intervención.",
                actionType: 'FILTER_DATA',
                filter: { property: 'metrics.water_cut', value: 80, operator: 'GREATER_THAN' },
                targetView: { lat: 8.6, lng: -64.5, zoom: 7 }
            };
        }

        // SCENARIO 5: Pressure Issues
        else if (this.containsAny(lowerQuery, ['presión', 'presion', 'pressure', 'baja'])) {
            response = {
                message: "Identificando pozos con baja presión de yacimiento (<1400 PSI).",
                actionType: 'FILTER_DATA',
                filter: { property: 'metrics.pressure_psi', value: 1400, operator: 'LESS_THAN' }
            };
        }

        // SCENARIO 6: Reset/Overview
        else if (this.containsAny(lowerQuery, ['reset', 'todos', 'all', 'general', 'overview'])) {
            response = {
                message: "Restableciendo vista general de toda la Faja Petrolífera del Orinoco.",
                actionType: 'RESET_VIEW',
                targetView: { lat: 8.6, lng: -64.5, zoom: 7 }
            };
        }

        // FALLBACK: Conversational response
        else {
            response = {
                message: `Entendido. Puedo ayudarte a visualizar activos en la Faja del Orinoco. 
          
Intenta consultas como:
• "Mostrar Bloque Carabobo"
• "Pozos con crudo pesado"
• "Alto corte de agua"
• "Pozos en mantenimiento"`,
                actionType: 'NONE'
            };
        }

        // Simulate API latency (realistic AI response time)
        return of(response).pipe(delay(1500));
    }

    /**
     * Helper method to check if query contains any of the keywords
     */
    private containsAny(text: string, keywords: string[]): boolean {
        return keywords.some(keyword => text.includes(keyword));
    }
}

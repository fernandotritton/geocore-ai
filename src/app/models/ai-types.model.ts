/**
 * Type definitions for Agentic AI workflows
 * Defines how the AI agent communicates with the map interface
 */

import { GeoCoordinate } from './oil-asset.model';

// Types of actions the AI Agent can perform on the map
export type MapActionType = 'FLY_TO' | 'FILTER_DATA' | 'RESET_VIEW' | 'NONE';

// Filter operators for data queries
export type FilterOperator = 'EQUALS' | 'GREATER_THAN' | 'LESS_THAN' | 'CONTAINS';

export interface MapFilter {
    property: string;       // Property to filter (e.g., 'status', 'metrics.api_gravity')
    value: any;            // Value to compare against
    operator: FilterOperator;
}

/**
 * Structured response from the AI Agent
 * This is the "command" that controls the map
 */
export interface AgentResponse {
    message: string;              // User-facing message from the AI
    actionType: MapActionType;    // What action the map should perform
    targetView?: GeoCoordinate;   // Where to move the camera (for FLY_TO)
    filter?: MapFilter;           // Data filter criteria (for FILTER_DATA)
}

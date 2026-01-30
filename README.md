# 🌍 GeoCore AI: Orinoco Belt Edition

### Plataforma de Inteligencia Geoespacial para Activos Energéticos

![Angular](https://img.shields.io/badge/Angular-17+-DD0031?style=for-the-badge&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178C6?style=for-the-badge&logo=typescript)
![Deck.gl](https://img.shields.io/badge/Deck.gl-WebGL-00D4FF?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## 📖 Sobre el Proyecto

**GeoCore AI** es un dashboard de visualización científica de alto rendimiento diseñado para la industria de Oil & Gas. Este proyecto simula un  entorno de operaciones real en la **Faja Petrolífera del Orinoco (Venezuela)**, permitiendo a los ingenieros de yacimientos visualizar, filtrar y analizar activos petroleros complejos mediante un globo terráqueo 3D interactivo y una interfaz de **Inteligencia Artificial Generativa**.

El objetivo principal es resolver dos problemas críticos de la industria:

1. **Visualización Masiva:** Renderizado eficiente de miles de pozos y datos sísmicos en el navegador.
2. **Accesibilidad de Datos:** Democratización de consultas técnicas complejas mediante lenguaje natural ("Agentic Workflows").

---

## 🚀 Características Clave

### 🗺️ Visualización 3D Avanzada (WebGL)

* Renderizado de **200+ puntos de datos** utilizando **Deck.gl** sobre engine WebGL.
* Visualización volumétrica de propiedades del crudo:
  * **Color:** Indica Gravedad API (Negro para Extrapesado <10°, Dorado para Liviano).
  * **Elevación:** Representa Presión del Yacimiento (PSI).
* Navegación optimizada para los bloques principales: **Boyacá, Junín, Ayacucho y Carabobo**.

### 🤖 Asistente de IA (Agentic Workflow)

* Integración de un **Agente Inteligente** simulado que traduce lenguaje natural a operaciones geoespaciales.
* **RAG (Retrieval-Augmented Generation) Pattern:** El sistema entiende el contexto del negocio.
  * *Usuario:* "Muéstrame pozos con alto corte de agua en el Bloque Carabobo".
  * *Sistema:* Filtra automáticamente pozos con `water_cut > 80%` y hace zoom a la zona Este (`FlyTo`).

### 📐 Ingeniería de Datos & GIS

* **Conversión de Coordenadas Legacy:** Implementación de una utilidad personalizada con **Proj4** para transformar datos históricos de **PSAD-56 (Datum La Canoa)** a **WGS84** en tiempo real en el cliente.
* Manejo de tipado estricto para propiedades físicas (API, PSI, Profundidad).
* Demostración práctica de conversión entre sistemas de referencia venezolanos.

### ⚡ Arquitectura Moderna (Angular 17+)

* Uso de **Angular Signals** para una gestión de estado reactiva y granular.
* Componentes **Standalone** para modularidad y lazy loading.
* Arquitectura limpia separando Servicios (Lógica de Negocio), Modelos (Tipos) y UI (Presentación).

---

## 🛠️ Tech Stack

| Categoría | Tecnologías |
|-----------|-------------|
| **Framework** | Angular 17+ (Signals, Standalone Components) |
| **Geospatial Engine** | Deck.gl (WebGL overlay) |
| **Scientific Computing** | Proj4 (Coordinate Transformation) |
| **Language** | TypeScript 5.0+ (Strict Mode) |
| **State Management** | Angular Signals & RxJS |
| **Styling** | SCSS & Glassmorphism UI |

---

## 🧠 Deep Dive Técnico

### 1. Transformación de Coordenadas (Legacy Data Support)

Uno de los mayores desafíos en campos maduros como la Faja del Orinoco es la integración de data histórica. Este proyecto incluye un motor de transformación que permite ingerir coordenadas UTM antiguas (PSAD-56) y proyectarlas correctamente en mapas web modernos sin necesidad de pre-procesamiento en el backend.

```typescript
// Ejemplo de la utilidad implementada en src/utils/geo-converter.ts
const webCoords = GeoConverter.fromLegacyToWeb(rawEasting, rawNorthing);
// Resultado: Conversión precisa usando parámetros de datum shift para Venezuela.
```

**Parámetros Datum Shift (towgs84):** `-270.933, 115.599, -360.226`

### 2. Optimización de Rendimiento

Para asegurar 60 FPS incluso con grandes datasets:

* Uso de capas `GeoJsonLayer` de Deck.gl que delegan el renderizado a la GPU.
* Implementación de `OnPush` change detection strategy en componentes visuales (donde aplicable).
* Renderizado WebGL para miles de geometrías simultáneas.

### 3. Agentic AI Workflow

El servicio `GeoAiService` demuestra el patrón de "Tool Orchestration":

```typescript
// El usuario hace una consulta en lenguaje natural
askAi("Mostrar pozos con alto corte de agua")

// El agente retorna un comando estructurado
{
  message: "Filtrando pozos con corte de agua >80%...",
  actionType: 'FILTER_DATA',
  filter: { property: 'metrics.water_cut', value: 80, operator: 'GREATER_THAN' }
}

// El mapa ejecuta la acción automáticamente
executeMapAction(response) // Aplica filtro visual
```

---

## 🏁 Instalación y Uso

### Prerrequisitos

* Node.js 18+ y npm
* (Opcional) Token de Mapbox para mapa base - obténlo gratis en [mapbox.com](https://mapbox.com)

### Pasos de Instalación

1. **Clonar el repositorio:**
```bash
git clone <repository-url>
cd geocore-ai
```

2. **Instalar dependencias:**
```bash
npm install
```

3. **Configurar variables de entorno (opcional):**
```bash
# Crear archivo .env si necesitas token de Mapbox
echo "MAPBOX_TOKEN=tu_token_aqui" > .env
```

4. **Ejecutar servidor de desarrollo:**
```bash
npm start
# o
ng serve
```

5. **Abrir en navegador:**
```
http://localhost:4200
```

---

## 💡 Consultas de Ejemplo

Prueba estos comandos en el chat de GeoCore AI:

| Consulta | Resultado |
|----------|-----------|
| `Mostrar Bloque Carabobo` | Navega a la región oriental |
| `Crudo pesado` | Filtra pozos con API < 10° |
| `Alto corte de agua` | Resalta pozos con >80% de agua |
| `Pozos en mantenimiento` | Muestra solo activos no productivos |
| `Reset` | Restaura vista general |

---

## 📁 Estructura del Proyecto

```
geocore-ai/
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── map-visualizer/     # Renderizado 3D con Deck.gl
│   │   │   └── smart-map/          # Integración AI + Mapa
│   │   ├── services/
│   │   │   └── geo-ai.service.ts   # Lógica de IA agéntica
│   │   ├── models/
│   │   │   ├── oil-asset.model.ts  # Tipos de datos petroleros
│   │   │   └── ai-types.model.ts   # Tipos de comandos AI
│   │   ├── utils/
│   │   │   └── geo-converter.ts    # Conversión PSAD56→WGS84
│   │   └── data/
│   │       └── orinoco-belt.mock.ts # Datos de prueba
│   └── styles.scss                  # Estilos globales
├── angular.json
├── package.json
└── README.md
```

---

## 🎯 Casos de Uso

Este proyecto está diseñado para demostrar habilidades en:

* ✅ **Frontend Avanzado:** Angular moderno con Signals y Standalone Components
* ✅ **Visualización Científica:** Renderizado WebGL de alto rendimiento
* ✅ **GIS Empresarial:** Manejo de sistemas de coordenadas complejos
* ✅ **AI Integration:** Flujos de trabajo agénticos y RAG patterns
* ✅ **Domain Knowledge:** Comprensión profunda de la industria petrolera

---

## 🔮 Roadmap Futuro

- [ ] Backend real con Python FastAPI
- [ ] Integración con LLM real (GPT-4 / Claude)
- [ ] Conexión con bases de datos PostGIS
- [ ] Layers adicionales (tuberías, sísmica 3D)
- [ ] Autenticación y multi-tenancy
- [ ] Exportación de reportes PDF

---

## 👤 Autor

**Fernando Parra**  
*Full Stack Developer especializado en Scientific Computing & Geospatial Visualization*

---

## 📄 Licencia

Este proyecto es un demo de portfolio. MIT License.

---

## 🙏 Agradecimientos

* Deck.gl team por la increíble librería de visualización
* PDVSA por inspiración en datos de la Faja del Orinoco
* Comunidad Angular por las herramientas modernas

---

**¿Preguntas o comentarios?** Abre un issue en este repositorio.

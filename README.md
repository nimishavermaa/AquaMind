# AquaMind Autonomous Ocean Decision Engine

AquaMind Autonomous Ocean Decision Engine is a full-stack prototype for autonomous ocean decision support.

## Agents

- `PollutionAgent` classifies pollution severity and pollution type from regional scores and image context.
- `BiodiversityAgent` calculates species decline from sightings, historical data, and fishing pressure.
- `PolicyAgent` converts agent outputs into conservation actions and a response priority.

## Platform Features

- React dashboard with a dark ocean-themed control center
- Leaflet risk map with clickable marine regions
- Trend analytics for biodiversity and pollution
- Image upload simulation for pollution type, fish visibility, and biodiversity impact
- Live GBIF species baseline lookup with fallback mock datasets
- Live Open-Meteo marine conditions with fallback mock ocean/weather data
- Python API for analysis, image processing, and dashboard region data
- Dismissible popup alert center instead of fixed toast stacking

## Core Calculations

- Baseline species count: GBIF occurrence-derived species richness when available, otherwise historical fallback data
- Current species count: user sightings + historical context + marine conditions + uploaded image fish visibility signal
- Decline rate: `((baseline_species_count - current_species_count) / baseline_species_count) * 100`
- Pollution score:
  `api_data * 0.5 + image_analysis * 0.3 + user_reports * 0.1 + inference_signals * 0.1`

## Run the sample

```bash
python3 main.py
```

## Run the backend API

```bash
python3 webapp.py
```

The API will be available at `http://127.0.0.1:8000/api/analyze`.

If port `8000` is already in use, run:

```bash
python3 webapp.py --port 8001
```

Additional endpoints:

- `GET /api/get-data`
- `POST /api/upload-image`

## Run the React dashboard

```bash
cd frontend
npm install
npm run dev
```

Then open `http://127.0.0.1:5173`.

## Build the dashboard

```bash
cd frontend
npm run build
```

If `frontend/dist` exists, `python3 webapp.py` will also serve the built dashboard.

## Run tests

```bash
python3 -m unittest discover -s tests -v
```

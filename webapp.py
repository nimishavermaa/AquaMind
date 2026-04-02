from __future__ import annotations

import argparse
import json
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from aquamind import AquaMindSystem, RegionInput
from aquamind.data import list_regions, simulate_environment_snapshot, simulate_image_analysis


FRONTEND_DIR = Path(__file__).parent / "frontend"
STATIC_DIR = FRONTEND_DIR / "dist"


class AquaMindRequestHandler(SimpleHTTPRequestHandler):
    system = AquaMindSystem()

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(STATIC_DIR), **kwargs)

    def end_headers(self) -> None:
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        super().end_headers()

    def do_OPTIONS(self) -> None:
        self.send_response(HTTPStatus.NO_CONTENT)
        self.end_headers()

    def do_POST(self) -> None:
        if self.path == "/api/upload-image":
            self._handle_image_upload()
            return

        if self.path != "/api/analyze":
            self.send_error(HTTPStatus.NOT_FOUND, "Endpoint not found")
            return

        content_length = int(self.headers.get("Content-Length", "0"))
        raw_payload = self.rfile.read(content_length)

        try:
            payload = json.loads(raw_payload.decode("utf-8"))
            region_input = RegionInput(
                region=payload["region"],
                pollution_score=int(payload["pollution_score"]),
                species_count=int(payload["species_count"]),
                species_decline_rate=float(payload["species_decline_rate"]),
                fishing_activity_level=str(payload["fishing_activity_level"]).upper(),
                pollution_metrics=payload.get("pollution_metrics"),
                image_description=payload.get("image_description") or None,
                historical_data=payload.get("historical_data"),
                image_analysis=payload.get("image_analysis"),
                user_reports=payload.get("user_reports"),
            )
            result = self.system.analyze(region_input)
        except (KeyError, TypeError, ValueError, json.JSONDecodeError) as exc:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"error": f"Invalid request: {exc}"},
            )
            return

        self._send_json(HTTPStatus.OK, result)

    def do_GET(self) -> None:
        if self.path == "/api/get-data":
            dashboard_payload = self._build_dashboard_payload()
            self._send_json(
                HTTPStatus.OK,
                dashboard_payload,
            )
            return

        if self.path == "/" and not STATIC_DIR.exists():
            body = (
                "<html><body style='font-family: sans-serif; background:#081423; color:#e8f7ff; "
                "padding:32px;'><h1>AquaMind API</h1><p>The React frontend is not built yet.</p>"
                "<p>Run <code>cd frontend && npm install && npm run dev</code> for development, "
                "or <code>cd frontend && npm run build</code> and then reload this page.</p></body></html>"
            ).encode("utf-8")
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if not STATIC_DIR.exists() and self.path != "/":
            self.send_error(HTTPStatus.NOT_FOUND, "Frontend build not found")
            return

        super().do_GET()

    def _handle_image_upload(self) -> None:
        content_length = int(self.headers.get("Content-Length", "0"))
        raw_payload = self.rfile.read(content_length)

        try:
            payload = json.loads(raw_payload.decode("utf-8"))
            analysis = simulate_image_analysis(
                filename=payload.get("filename"),
                description=payload.get("description"),
            )
        except (TypeError, ValueError, json.JSONDecodeError) as exc:
            self._send_json(
                HTTPStatus.BAD_REQUEST,
                {"error": f"Invalid request: {exc}"},
            )
            return

        self._send_json(HTTPStatus.OK, analysis)

    def _send_json(self, status: HTTPStatus, payload: dict[str, object]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _build_dashboard_payload(self) -> dict[str, object]:
        regions = list_regions()
        environment_overview: list[dict[str, object]] = []
        live_sources_detected = False

        for region in regions:
            region_name = str(region["name"])
            environment = simulate_environment_snapshot(region_name)
            coordinates = region.get("coordinates") or []
            marine_summary = None
            weather_direction_summary = None
            noaa_wave_summary = None
            if len(coordinates) == 2:
                marine_summary = self.system.weather_client.get_marine_conditions(
                    float(coordinates[0]),
                    float(coordinates[1]),
                )
                weather_direction_summary = self.system.weather_client.get_weather_direction(
                    float(coordinates[0]),
                    float(coordinates[1]),
                )
                noaa_wave_summary = self.system.noaa_client.get_wave_direction(
                    float(coordinates[0]),
                    float(coordinates[1]),
                )

            merged_environment = self.system._merge_environment(
                environment,
                gbif_summary=None,
                marine_summary=marine_summary,
                weather_direction_summary=weather_direction_summary,
                noaa_wave_summary=noaa_wave_summary,
            )
            if merged_environment["source_mode"] == "live":
                live_sources_detected = True

            environment_overview.append(
                {
                    "region": region_name,
                    **merged_environment,
                }
            )

        return {
            "source_mode": "live" if live_sources_detected else "mock",
            "regions": regions,
            "environment_overview": environment_overview,
        }


def run_server(host: str = "127.0.0.1", port: int = 8000) -> None:
    try:
        server = ThreadingHTTPServer((host, port), AquaMindRequestHandler)
    except OSError as exc:
        if exc.errno == 48:
            raise OSError(
                f"Port {port} is already in use. Start AquaMind with a different port, "
                f'for example: python3 webapp.py --port {port + 1}'
            ) from exc
        raise

    print(f"AquaMind dashboard running at http://{host}:{port}")
    server.serve_forever()


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run the AquaMind backend server.")
    parser.add_argument("--host", default="127.0.0.1", help="Host interface to bind")
    parser.add_argument("--port", type=int, default=8000, help="Port to bind")
    return parser.parse_args()


if __name__ == "__main__":
    args = parse_args()
    run_server(host=args.host, port=args.port)

import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { LocateFixed, MapPin, Minus, Plus, Search, Thermometer } from 'lucide-react';
import { PUENTE_PIEDRA_HUBS } from '../data/puentePiedraData';
import { HubPoint, MapLayerMode } from '../types';

export const InspectorMapasTab: React.FC = () => {
  const [mapLayer, setMapLayer] = useState<MapLayerMode>('streets');
  const [heatmapEnabled, setHeatmapEnabled] = useState<boolean>(true);
  const [selectedHubId, setSelectedHubId] = useState<string>('ovalo-pp');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [tileErrorFallback, setTileErrorFallback] = useState<boolean>(false);

  const leafletContainerRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const leafletTileRef = useRef<L.TileLayer | null>(null);
  const leafletGroupRef = useRef<L.LayerGroup | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const offlineTransformRef = useRef({
    panX: 0,
    panY: 0,
    zoom: 1.0,
    dragging: false,
    startX: 0,
    startY: 0,
  });

  const selectedHub: HubPoint =
    PUENTE_PIEDRA_HUBS.find((h) => h.id === selectedHubId) || PUENTE_PIEDRA_HUBS[0];

  const isOfflineMode = mapLayer === 'offline' || tileErrorFallback;

  const drawOfflineCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 560;
    const height = 310;
    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { panX, panY, zoom } = offlineTransformRef.current;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Rich dark-navy or crisp daylight street background
    const isSat = mapLayer === 'satellite';
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    if (isSat) {
      bgGrad.addColorStop(0, '#0B1324');
      bgGrad.addColorStop(1, '#172542');
    } else {
      bgGrad.addColorStop(0, '#F8FAFC');
      bgGrad.addColorStop(1, '#FFF1F4');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle coordinate grid
    ctx.strokeStyle = isSat ? 'rgba(148, 163, 184, 0.12)' : 'rgba(216, 27, 70, 0.08)';
    ctx.lineWidth = 1;
    const step = 34 * zoom;
    for (let x = (panX % step) - step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = (panY % step) - step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Major Puente Piedra Corridors (Panamericana Norte, Av. Lecaros, Av. San Juan)
    ctx.lineCap = 'round';
    ctx.strokeStyle = isSat ? '#334155' : '#FFFFFF';
    ctx.lineWidth = 11 * zoom;
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + panX, -40);
    ctx.lineTo(width * 0.48 + panX, height + 40);
    ctx.moveTo(-40, height * 0.52 + panY);
    ctx.lineTo(width + 40, height * 0.48 + panY);
    ctx.moveTo(width * 0.18 + panX, height * 0.16 + panY);
    ctx.lineTo(width * 0.84 + panX, height * 0.84 + panY);
    ctx.stroke();

    // Corridor dashed center lines
    ctx.strokeStyle = isSat ? '#64748B' : '#FBCFE8';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(width * 0.5 + panX, -40);
    ctx.lineTo(width * 0.48 + panX, height + 40);
    ctx.stroke();
    ctx.setLineDash([]);

    // District badge label
    ctx.fillStyle = isSat ? '#CBD5E1' : '#64748B';
    ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Puente Piedra · Panamericana Norte / Av. Lecaros', 14, 22);

    // Hubs + Heatmap Halos
    PUENTE_PIEDRA_HUBS.forEach((hub) => {
      const cx = (hub.nx - 0.5) * width * zoom + width / 2 + panX;
      const cy = (hub.ny - 0.5) * height * zoom + height / 2 + panY;

      if (heatmapEnabled) {
        const radius = (38 + hub.intensity * 30) * zoom;
        const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, radius);
        grad.addColorStop(0, 'rgba(216, 27, 70, 0.62)');
        grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.28)');
        grad.addColorStop(1, 'rgba(250, 204, 21, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      const isSelected = hub.id === selectedHubId;

      if (isSelected) {
        ctx.strokeStyle = '#D81B46';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, 15, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = isSelected ? '#0B1324' : '#D81B46';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, isSelected ? 10 : 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isSat ? '#F8FAFC' : '#0F172A';
      ctx.font = `${isSelected ? '800' : '700'} 10.5px "Plus Jakarta Sans", sans-serif`;
      ctx.fillText(hub.name, cx + 13, cy + 4);
    });

    ctx.restore();
  };

  // Initialize / update Leaflet when in Streets or Satellite mode
  useEffect(() => {
    if (isOfflineMode) return;
    const container = leafletContainerRef.current;
    if (!container) return;

    try {
      if (!leafletMapRef.current) {
        leafletMapRef.current = L.map(container, { zoomControl: false }).setView(
          [-11.8638, -77.0715],
          15
        );
        leafletGroupRef.current = L.layerGroup().addTo(leafletMapRef.current);
      }

      if (leafletTileRef.current) {
        leafletMapRef.current.removeLayer(leafletTileRef.current);
      }

      const tileUrl =
        mapLayer === 'satellite'
          ? 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
          : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      const tileLayer = L.tileLayer(tileUrl, {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap · ATU Puente Piedra',
      });

      let tileErrors = 0;
      tileLayer.on('tileerror', () => {
        tileErrors += 1;
        if (tileErrors >= 3) {
          setTileErrorFallback(true);
        }
      });

      tileLayer.addTo(leafletMapRef.current);
      leafletTileRef.current = tileLayer;

      const group = leafletGroupRef.current;
      if (group) {
        group.clearLayers();
        PUENTE_PIEDRA_HUBS.forEach((hub) => {
          if (heatmapEnabled) {
            L.circle([hub.lat, hub.lng], {
              radius: 160 + hub.intensity * 105,
              color: 'transparent',
              fillColor: '#F59E0B',
              fillOpacity: 0.16,
            }).addTo(group);

            L.circle([hub.lat, hub.lng], {
              radius: 95 + hub.intensity * 65,
              color: '#D81B46',
              weight: 1,
              fillColor: hub.intensity > 0.85 ? '#D81B46' : '#F97316',
              fillOpacity: 0.28,
            }).addTo(group);
          }

          const isSelected = hub.id === selectedHubId;
          const pinIcon = L.divIcon({
            className: '',
            html: `<div style="width:${isSelected ? 22 : 18}px;height:${
              isSelected ? 22 : 18
            }px;border-radius:9999px;background:${
              isSelected ? '#0B1324' : '#D81B46'
            };border:3px solid #FFFFFF;box-shadow:0 3px 10px rgba(0,0,0,0.35);"></div>`,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });

          L.marker([hub.lat, hub.lng], { icon: pinIcon })
            .bindPopup(
              `<strong>${hub.name}</strong><br/>${hub.traffic}<br/>${hub.crowds}`
            )
            .on('click', () => setSelectedHubId(hub.id))
            .addTo(group);
        });
      }

      setTimeout(() => {
        leafletMapRef.current?.invalidateSize();
      }, 60);
    } catch {
      setTileErrorFallback(true);
    }
  }, [mapLayer, heatmapEnabled, selectedHubId, isOfflineMode]);

  useEffect(() => {
    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (isOfflineMode) {
      drawOfflineCanvas();
    }
  });

  const handleSelectHub = (hubId: string) => {
    setSelectedHubId(hubId);
    const hub = PUENTE_PIEDRA_HUBS.find((h) => h.id === hubId);
    if (hub && !isOfflineMode && leafletMapRef.current) {
      leafletMapRef.current.setView([hub.lat, hub.lng], 16);
    }
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    const q = val.trim().toLowerCase();
    if (!q) return;
    const match = PUENTE_PIEDRA_HUBS.find((h) => h.name.toLowerCase().includes(q));
    if (match) {
      handleSelectHub(match.id);
    }
  };

  const handleZoom = (delta: number) => {
    if (!isOfflineMode && leafletMapRef.current) {
      leafletMapRef.current.setZoom(leafletMapRef.current.getZoom() + delta);
    } else {
      const nextZoom = Math.min(
        1.75,
        Math.max(0.75, Number((offlineTransformRef.current.zoom + delta * 0.15).toFixed(2)))
      );
      offlineTransformRef.current.zoom = nextZoom;
      drawOfflineCanvas();
    }
  };

  const handleRecenter = () => {
    if (!isOfflineMode && leafletMapRef.current) {
      leafletMapRef.current.setView([selectedHub.lat, selectedHub.lng], 15);
    } else {
      offlineTransformRef.current.panX = 0;
      offlineTransformRef.current.panY = 0;
      offlineTransformRef.current.zoom = 1.0;
      drawOfflineCanvas();
    }
  };

  return (
    <div className="space-y-3.5">
      <div className="bg-white border border-slate-200/90 rounded-3xl p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
              Mapa interactivo y calor · Puente Piedra
            </h2>
            <p className="text-xs text-slate-500">
              {isOfflineMode
                ? 'Modo Offline PP interactivo · Arrastra para explorar paraderos y zonas térmicas'
                : `Vista ${mapLayer === 'satellite' ? 'Satélite' : 'Calles'} · Congestión y presencia escolar`}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleZoom(1)}
              aria-label="Acercar mapa"
              className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 flex items-center justify-center transition-colors"
            >
              <Plus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(-1)}
              aria-label="Alejar mapa"
              className="w-11 h-11 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-900 flex items-center justify-center transition-colors"
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleRecenter}
              aria-label="Centrar en Puente Piedra"
              className="min-h-[44px] px-3 rounded-xl border border-rose-200 bg-[#FFF3F6] text-[#D81B46] font-extrabold text-xs flex items-center gap-1.5"
            >
              <LocateFixed className="w-3.5 h-3.5" />
              <span>PP</span>
            </button>
          </div>
        </div>

        {/* Search + Layer Switcher */}
        <div className="grid grid-cols-1 gap-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Buscar paradero (Óvalo, Lecaros, San Juan...)"
              className="w-full min-h-[44px] border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs font-medium bg-slate-50/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B46]"
            />
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl">
            {(['streets', 'satellite', 'offline'] as MapLayerMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setTileErrorFallback(false);
                  setMapLayer(mode);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-extrabold transition-all whitespace-nowrap ${
                  mapLayer === mode
                    ? 'bg-[#D81B46] text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                {mode === 'streets' ? 'Calles' : mode === 'satellite' ? 'Satélite' : 'Offline PP'}
              </button>
            ))}
          </div>
        </div>

        {/* Heatmap Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FFF3F6] border border-[#F3D5DD] rounded-2xl px-3.5 py-2.5">
          <label className="flex items-center gap-2.5 text-xs font-bold text-slate-900 cursor-pointer min-h-[28px]">
            <input
              type="checkbox"
              checked={heatmapEnabled}
              onChange={(e) => setHeatmapEnabled(e.target.checked)}
              className="w-4 h-4 accent-[#D81B46] rounded"
            />
            <Thermometer className="w-4 h-4 text-[#D81B46]" />
            <span>Mapa de calor: tráfico, congestión y afluencia escolar</span>
          </label>
          <span className="text-[11px] font-extrabold text-[#A81134]">{selectedHub.name}</span>
        </div>

        {/* Map Viewport */}
        <div className="rounded-2xl overflow-hidden border border-slate-200 relative">
          {!isOfflineMode ? (
            <div ref={leafletContainerRef} className="w-full h-[310px]" />
          ) : (
            <canvas
              ref={canvasRef}
              className="w-full h-[310px] block touch-none cursor-grab active:cursor-grabbing"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                offlineTransformRef.current.dragging = true;
                offlineTransformRef.current.startX =
                  e.clientX - offlineTransformRef.current.panX;
                offlineTransformRef.current.startY =
                  e.clientY - offlineTransformRef.current.panY;
              }}
              onPointerMove={(e) => {
                if (!offlineTransformRef.current.dragging) return;
                offlineTransformRef.current.panX =
                  e.clientX - offlineTransformRef.current.startX;
                offlineTransformRef.current.panY =
                  e.clientY - offlineTransformRef.current.startY;
                drawOfflineCanvas();
              }}
              onPointerUp={(e) => {
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                offlineTransformRef.current.dragging = false;
              }}
              onPointerCancel={() => {
                offlineTransformRef.current.dragging = false;
              }}
              onPointerLeave={() => {
                offlineTransformRef.current.dragging = false;
              }}
              onClick={(e) => {
                const canvas = canvasRef.current;
                if (!canvas) return;
                const rect = canvas.getBoundingClientRect();
                const clickX = e.clientX - rect.left;
                const clickY = e.clientY - rect.top;
                const { panX, panY, zoom } = offlineTransformRef.current;
                for (const hub of PUENTE_PIEDRA_HUBS) {
                  const px = (hub.nx - 0.5) * rect.width * zoom + rect.width / 2 + panX;
                  const py = (hub.ny - 0.5) * rect.height * zoom + rect.height / 2 + panY;
                  if (Math.hypot(clickX - px, clickY - py) <= 24) {
                    handleSelectHub(hub.id);
                    break;
                  }
                }
              }}
            />
          )}
        </div>

        {/* Hub Quick Chips */}
        <div className="flex flex-wrap gap-1.5">
          {PUENTE_PIEDRA_HUBS.map((hub) => {
            const active = hub.id === selectedHubId;
            return (
              <button
                key={hub.id}
                type="button"
                onClick={() => handleSelectHub(hub.id)}
                className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  active
                    ? 'bg-[#D81B46] text-white border-[#D81B46] shadow-xs'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:border-rose-300'
                }`}
              >
                {hub.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Hub Telemetry Card */}
      <div className="space-y-3.5">
        <div className="bg-white border border-slate-200/90 rounded-3xl p-4 shadow-xs space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-rose-100 text-[#D81B46] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-slate-500">Paradero seleccionado</div>
                <h3 className="text-sm font-extrabold text-slate-900">{selectedHub.name}</h3>
              </div>
            </div>
            <span className="font-mono-kpi text-xs font-extrabold px-2.5 py-1 rounded-xl bg-[#0B1324] text-white shrink-0">
              {Math.round(selectedHub.intensity * 100)}% calor
            </span>
          </div>

          <div className="space-y-2 pt-1 text-xs">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <div className="text-[11px] font-bold text-slate-500">Tráfico y congestión</div>
              <div className="font-bold text-slate-900 mt-0.5">{selectedHub.traffic}</div>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <div className="text-[11px] font-bold text-slate-500">Presencia de personas</div>
              <div className="font-bold text-slate-900 mt-0.5">{selectedHub.crowds}</div>
            </div>

            <div className="rounded-2xl bg-[#FFF3F6] border border-[#F3D5DD] p-3">
              <div className="text-[11px] font-bold text-[#A81134]">Nota operativa ATU</div>
              <p className="text-slate-800 mt-0.5 leading-relaxed">{selectedHub.note}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

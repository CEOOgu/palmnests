import React, { useState, useRef, useEffect, useCallback } from 'react';
import { RoomArea3D } from '../types';
import {
  Eye,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Compass,
  DoorOpen,
  Images,
  Box,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface Hotspot {
  yaw: number;
  pitch: number;
  title: string;
  description: string;
}

interface PanoramaViewerProps {
  imageUrl: string;
  roomName: string;
  areas3D?: RoomArea3D[];
  photos?: string[];
  gadgetBrands?: string[];
  lowDataMode?: boolean;
}

export const PanoramaViewer: React.FC<PanoramaViewerProps> = ({
  imageUrl,
  roomName,
  areas3D = [],
  photos = [],
  gadgetBrands = [],
  lowDataMode = false,
}) => {
  // Always open on 360° / 3D viewer FIRST per spec
  const [viewerMode, setViewerMode] = useState<'3d' | 'photos'>('3d');
  const [activeAreaIndex, setActiveAreaIndex] = useState(0);
  const [isDoorTransitioning, setIsDoorTransitioning] = useState(false);
  const [doorTargetLabel, setDoorTargetLabel] = useState('');

  // Standard photos state + zoom
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [photoZoom, setPhotoZoom] = useState(1);

  // 360 canvas state
  const [isLoaded, setIsLoaded] = useState(!lowDataMode);
  const [isLoading, setIsLoading] = useState(false);
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [fov, setFov] = useState(75); // Smaller FOV = Zoomed In (40..95)
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });

  const resolvedAreas: RoomArea3D[] =
    areas3D.length > 0
      ? areas3D
      : [
          {
            id: 'main',
            label: 'Main Suite',
            doorButtonLabel: 'Return → Main Suite',
            imageUrl,
            caption: `360° View of ${roomName}`,
          },
        ];

  const currentArea = resolvedAreas[activeAreaIndex] || resolvedAreas[0];
  const resolvedPhotos = photos.length > 0 ? photos : [imageUrl];

  // Build hotspots using verified gadget brands if provided
  const hotspots: Hotspot[] = [
    {
      yaw: 20,
      pitch: -4,
      title: gadgetBrands[0] || 'LG Dual Inverter AC',
      description: 'Verified high-efficiency cooling powered by 24/7 uninterrupted backup.',
    },
    {
      yaw: -55,
      pitch: 10,
      title: gadgetBrands[1] || 'Hisense 55" 4K Smart TV',
      description: 'Crisp UHD Smart TV with cable channels and streaming ready.',
    },
    {
      yaw: 115,
      pitch: -12,
      title: gadgetBrands[2] || 'Thermocool Mini-Bar',
      description: 'Stocked chilled mini-bar refrigerator and cordless beverage kettle.',
    },
  ];

  // Reset area index when room changes
  useEffect(() => {
    setActiveAreaIndex(0);
    setActivePhotoIndex(0);
    setPhotoZoom(1);
    setFov(75);
    setYaw(0);
    setPitch(0);
    setActiveHotspot(null);
    setViewerMode('3d');
  }, [roomName, imageUrl]);

  const loadPanoramaImage = useCallback((url: string) => {
    setIsLoading(true);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = url;
    img.onload = () => {
      imageRef.current = img;
      setIsLoading(false);
      setIsLoaded(true);
    };
    img.onerror = () => {
      setIsLoading(false);
      setIsLoaded(true);
    };
  }, []);

  // Auto-load 360° image immediately when not in low-data mode so 3D-first experience shines immediately
  useEffect(() => {
    if (!lowDataMode || isLoaded) {
      loadPanoramaImage(currentArea.imageUrl);
    }
  }, [currentArea.imageUrl, lowDataMode, isLoaded, loadPanoramaImage]);

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    const img = imageRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      const normYaw = ((yaw % 360) + 360) % 360;
      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;

      const srcX = (normYaw / 360) * imgW;
      const pitchRatio = (pitch + 45) / 90;
      const srcY = Math.max(0, Math.min(imgH * 0.4, (1 - pitchRatio) * (imgH * 0.3)));
      const viewSliceW = Math.min(imgW, (fov / 110) * (imgW * 0.65));
      const viewSliceH = Math.min(imgH, (fov / 110) * (imgH * 0.72));

      const remainingW = imgW - srcX;
      if (srcX + viewSliceW <= imgW) {
        ctx.drawImage(img, srcX, srcY, viewSliceW, viewSliceH, 0, 0, width, height);
      } else {
        const slice1W = remainingW;
        const slice2W = viewSliceW - slice1W;
        const dest1W = (slice1W / viewSliceW) * width;
        const dest2W = width - dest1W;
        ctx.drawImage(img, srcX, srcY, slice1W, viewSliceH, 0, 0, dest1W, height);
        ctx.drawImage(img, 0, srcY, slice2W, viewSliceH, dest1W, 0, dest2W, height);
      }
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#173B27');
      grad.addColorStop(0.5, '#255c3e');
      grad.addColorStop(1, '#10291b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Draw appliance hotspots on the main area
    if (activeAreaIndex === 0) {
      hotspots.forEach((hs) => {
        let diffYaw = hs.yaw - yaw;
        while (diffYaw < -180) diffYaw += 360;
        while (diffYaw > 180) diffYaw -= 360;
        const diffPitch = hs.pitch - pitch;
        const halfFov = fov / 2;

        if (Math.abs(diffYaw) < halfFov && Math.abs(diffPitch) < halfFov * 0.7) {
          const screenX = width / 2 + (diffYaw / halfFov) * (width / 2);
          const screenY = height / 2 - (diffPitch / (halfFov * 0.7)) * (height / 2);

          ctx.save();
          ctx.beginPath();
          ctx.arc(screenX, screenY, 13, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(184, 134, 59, 0.35)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(screenX, screenY, 6.5, 0, Math.PI * 2);
          ctx.fillStyle = '#F9F7F1';
          ctx.strokeStyle = '#173B27';
          ctx.lineWidth = 2.5;
          ctx.fill();
          ctx.stroke();

          ctx.font = '700 11px system-ui, sans-serif';
          const textWidth = ctx.measureText(hs.title).width;
          ctx.fillStyle = 'rgba(23, 59, 39, 0.92)';
          ctx.fillRect(screenX - textWidth / 2 - 7, screenY + 12, textWidth + 14, 21);
          ctx.fillStyle = '#F9F7F1';
          ctx.textAlign = 'center';
          ctx.fillText(hs.title, screenX, screenY + 26);
          ctx.restore();
        }
      });
    }
  }, [yaw, pitch, fov, hotspots, activeAreaIndex]);

  useEffect(() => {
    if (!isLoaded || viewerMode !== '3d') return;
    renderFrame();
  }, [isLoaded, viewerMode, renderFrame, isLoading]);

  useEffect(() => {
    if (!isAutoRotating || !isLoaded || viewerMode !== '3d') return;
    const interval = setInterval(() => {
      setYaw((prev) => (prev + 0.35) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, [isAutoRotating, isLoaded, viewerMode]);

  // Smooth animated door-opening zoom-fade transition between room areas
  const handleOpenDoorToArea = (targetIdx: number) => {
    if (targetIdx === activeAreaIndex || isDoorTransitioning) return;
    const target = resolvedAreas[targetIdx];
    setDoorTargetLabel(target.label);
    setIsDoorTransitioning(true);
    setActiveHotspot(null);

    setTimeout(() => {
      setActiveAreaIndex(targetIdx);
      setYaw(0);
      setPitch(0);
      setFov(75);
      loadPanoramaImage(target.imageUrl);
      setTimeout(() => {
        setIsDoorTransitioning(false);
      }, 260);
    }, 360);
  };

  const handleZoomIn = () => {
    if (viewerMode === '3d') {
      setFov((prev) => Math.max(40, prev - 10));
    } else {
      setPhotoZoom((prev) => Math.min(2.4, Number((prev + 0.3).toFixed(1))));
    }
  };

  const handleZoomOut = () => {
    if (viewerMode === '3d') {
      setFov((prev) => Math.min(95, prev + 10));
    } else {
      setPhotoZoom((prev) => Math.max(1, Number((prev - 0.3).toFixed(1))));
    }
  };

  const zoomPercent =
    viewerMode === '3d'
      ? Math.round(((95 - fov) / 55) * 100 + 100)
      : Math.round(photoZoom * 100);

  const handlePointerDown = (clientX: number, clientY: number) => {
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: clientX, y: clientY };
    setIsAutoRotating(false);
  };

  const handlePointerMove = (clientX: number, clientY: number) => {
    if (!isDraggingRef.current) return;
    const deltaX = clientX - lastMousePosRef.current.x;
    const deltaY = clientY - lastMousePosRef.current.y;
    lastMousePosRef.current = { x: clientX, y: clientY };
    setYaw((prev) => (prev - deltaX * 0.3) % 360);
    setPitch((prev) => Math.max(-40, Math.min(40, prev + deltaY * 0.25)));
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Mode Pill Toggle: 360° / 3D Tour FIRST + Slide to Standard Photos */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex items-center p-1 rounded-2xl bg-[#F9F7F1] border border-stone-200 shadow-xs"
          role="tablist"
          aria-label="Room media viewer mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewerMode === '3d'}
            onClick={() => setViewerMode('3d')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewerMode === '3d'
                ? 'bg-[#173B27] text-white shadow-sm'
                : 'text-[#173B27] hover:bg-white'
            }`}
          >
            <Box className="w-3.5 h-3.5" />
            <span>360° / 3D Tour</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewerMode === 'photos'}
            onClick={() => setViewerMode('photos')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              viewerMode === 'photos'
                ? 'bg-[#173B27] text-white shadow-sm'
                : 'text-[#173B27] hover:bg-white'
            }`}
          >
            <Images className="w-3.5 h-3.5" />
            <span>Standard Photos ({resolvedPhotos.length})</span>
          </button>
        </div>

        {/* Zoom Level & Explicit Zoom Controls */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono font-bold text-stone-500 px-2 py-1 rounded-lg bg-stone-100 border border-stone-200">
            Zoom {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Zoom out"
            className="p-1.5 rounded-xl bg-white border border-stone-200 text-[#173B27] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Zoom in"
            className="p-1.5 rounded-xl bg-white border border-stone-200 text-[#173B27] hover:bg-stone-100 transition-colors cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Viewer Canvas / Gallery Stage */}
      <div
        ref={containerRef}
        className="relative w-full rounded-2xl overflow-hidden bg-neutral-900 border border-[#173B27]/20 shadow-lg select-none"
        style={{ height: isFullscreen ? '100vh' : '380px' }}
        aria-label={`Interactive 360 and photo viewer for ${roomName}`}
      >
        {viewerMode === '3d' ? (
          !isLoaded ? (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center bg-stone-900/92 text-stone-100">
              <div className="w-16 h-16 mb-4 rounded-full bg-[#173B27] border border-[#B8863B]/50 flex items-center justify-center text-[#E3BA73]">
                <Eye className="w-8 h-8" />
              </div>
              <span className="px-3 py-1 mb-2 text-xs font-bold tracking-wider uppercase rounded-full bg-[#B8863B] text-white">
                Low-Data 360° Mode
              </span>
              <h4 className="text-lg font-bold text-stone-100 max-w-sm mb-1">
                Tour {roomName} in Interactive 3D
              </h4>
              <p className="text-xs text-stone-300 max-w-xs mb-5">
                Tap below to load the interactive 360° room tour with door transitions and zoom inspection.
              </p>
              <button
                type="button"
                onClick={() => loadPanoramaImage(currentArea.imageUrl)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm bg-[#173B27] hover:bg-[#1f4e34] text-white shadow-lg cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>Launch 360° Room Tour</span>
              </button>
            </div>
          ) : (
            <div
              className={`relative w-full h-full cursor-grab active:cursor-grabbing transition-all duration-300 ${
                isDoorTransitioning ? 'scale-115 opacity-25 blur-[2px]' : 'scale-100 opacity-100'
              }`}
              onMouseDown={(e) => handlePointerDown(e.clientX, e.clientY)}
              onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
              onMouseUp={handlePointerUp}
              onMouseLeave={handlePointerUp}
              onTouchStart={(e) => {
                if (e.touches[0]) handlePointerDown(e.touches[0].clientX, e.touches[0].clientY);
              }}
              onTouchMove={(e) => {
                if (e.touches[0]) handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
              }}
              onTouchEnd={handlePointerUp}
            >
              <canvas
                ref={canvasRef}
                width={900}
                height={480}
                className="w-full h-full object-cover block"
              />

              {/* Top-left Active Area & Compass Pill */}
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <div className="bg-[#173B27]/90 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-white border border-white/15 flex items-center gap-1.5 shadow">
                  <Compass
                    className="w-4 h-4 text-[#E3BA73] transition-transform duration-100"
                    style={{ transform: `rotate(${-yaw}deg)` }}
                  />
                  <span>{currentArea.label}</span>
                  <span className="text-stone-300 font-mono text-[10px]">
                    {Math.round(((yaw % 360) + 360) % 360)}°
                  </span>
                </div>
              </div>

              {/* Top-right In-Viewer Controls */}
              <div className="absolute top-3 right-3 flex items-center gap-1 bg-stone-900/80 backdrop-blur-md p-1 rounded-xl border border-stone-700/60 shadow">
                <button
                  type="button"
                  onClick={() => setIsAutoRotating(!isAutoRotating)}
                  aria-label="Toggle auto rotation"
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isAutoRotating
                      ? 'bg-[#B8863B] text-white'
                      : 'text-stone-200 hover:bg-stone-800'
                  }`}
                >
                  <RotateCw className={`w-4 h-4 ${isAutoRotating ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleZoomIn}
                  aria-label="3D Zoom in"
                  className="p-1.5 rounded-lg text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleZoomOut}
                  aria-label="3D Zoom out"
                  className="p-1.5 rounded-lg text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label="Toggle fullscreen"
                  className="p-1.5 rounded-lg text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>

              {/* Interactive Animated Door-Opening Hotspot Buttons */}
              {resolvedAreas.length > 1 && (
                <div className="absolute bottom-11 inset-x-3 flex flex-wrap items-center justify-center gap-2 z-20">
                  {resolvedAreas.map((area, idx) => {
                    const isCurrent = idx === activeAreaIndex;
                    return (
                      <button
                        key={area.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDoorToArea(idx);
                        }}
                        disabled={isCurrent}
                        className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-extrabold shadow-lg border transition-all cursor-pointer ${
                          isCurrent
                            ? 'bg-white/95 text-[#173B27] border-[#B8863B] cursor-default'
                            : 'bg-[#B8863B] hover:bg-[#9f7230] text-white border-white/30 hover:scale-105 active:scale-95'
                        }`}
                      >
                        <DoorOpen className="w-3.5 h-3.5" />
                        <span>{isCurrent ? `Viewing: ${area.label}` : area.doorButtonLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Verified Appliance Inspection Pills */}
              {activeAreaIndex === 0 && (
                <div className="absolute top-14 left-3 right-3 flex flex-wrap gap-1.5 pointer-events-auto">
                  {hotspots.map((hs) => (
                    <button
                      type="button"
                      key={hs.title}
                      onClick={(e) => {
                        e.stopPropagation();
                        setYaw(hs.yaw);
                        setPitch(hs.pitch);
                        setActiveHotspot(hs);
                      }}
                      className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        activeHotspot?.title === hs.title
                          ? 'bg-[#B8863B] text-white border-white/40 font-bold shadow'
                          : 'bg-stone-900/75 text-stone-200 border-stone-600/70 hover:bg-stone-800'
                      }`}
                    >
                      {hs.title}
                    </button>
                  ))}
                </div>
              )}

              {/* Active Appliance Hotspot Popup */}
              {activeHotspot && (
                <div className="absolute top-24 left-4 right-4 sm:right-auto sm:max-w-xs bg-[#173B27]/95 backdrop-blur-lg border border-[#B8863B]/60 p-3 rounded-2xl shadow-2xl text-stone-100 z-30">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-extrabold text-[#E3BA73] uppercase tracking-wider">
                      Verified In-Room Equipment
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      className="text-stone-300 hover:text-white text-xs px-1.5 py-0.5 rounded bg-white/10 cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <p className="font-bold text-xs text-white">{activeHotspot.title}</p>
                  <p className="text-[11px] text-stone-200 mt-0.5">{activeHotspot.description}</p>
                </div>
              )}

              {/* Bottom Caption Strip */}
              <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 bg-stone-950/80 backdrop-blur-md px-3.5 py-1 rounded-full text-[11px] text-stone-200 border border-white/10 whitespace-nowrap max-w-[92%] truncate pointer-events-none">
                {currentArea.caption} • Drag to inspect 360°
              </div>
            </div>
          )
        ) : (
          /* STANDARD PHOTOS MODE WITH ZOOM IN / OUT */
          <div className="relative w-full h-full bg-stone-950 flex items-center justify-center overflow-hidden">
            <img
              src={resolvedPhotos[activePhotoIndex]}
              alt={`${roomName} photo ${activePhotoIndex + 1}`}
              className="w-full h-full object-cover transition-transform duration-300"
              style={{ transform: `scale(${photoZoom})` }}
            />
            {resolvedPhotos.length > 1 && (
              <div className="absolute inset-x-3 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
                <button
                  type="button"
                  onClick={() => {
                    setPhotoZoom(1);
                    setActivePhotoIndex((p) => (p > 0 ? p - 1 : resolvedPhotos.length - 1));
                  }}
                  aria-label="Previous room photo"
                  className="pointer-events-auto p-2 rounded-full bg-stone-900/75 text-white hover:bg-[#173B27] transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoZoom(1);
                    setActivePhotoIndex((p) => (p < resolvedPhotos.length - 1 ? p + 1 : 0));
                  }}
                  aria-label="Next room photo"
                  className="pointer-events-auto p-2 rounded-full bg-stone-900/75 text-white hover:bg-[#173B27] transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-stone-900/85 text-white px-3 py-1 rounded-full text-xs font-semibold border border-white/15">
              Photo {activePhotoIndex + 1} of {resolvedPhotos.length} • Use Zoom to inspect finishes
            </div>
          </div>
        )}

        {/* Animated Door-Opening Overlay */}
        {isDoorTransitioning && (
          <div className="absolute inset-0 z-40 bg-[#173B27]/85 backdrop-blur-md flex flex-col items-center justify-center text-white animate-in fade-in">
            <div className="w-14 h-14 rounded-2xl bg-[#B8863B] flex items-center justify-center mb-3 shadow-xl animate-pulse">
              <DoorOpen className="w-7 h-7 text-white" />
            </div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#E3BA73]">
              Opening Door...
            </p>
            <p className="text-lg font-serif font-extrabold mt-0.5">{doorTargetLabel}</p>
          </div>
        )}
      </div>
    </div>
  );
};

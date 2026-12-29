import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Eye, RotateCw, ZoomIn, ZoomOut, Maximize2, Compass, AlertCircle, WifiOff } from 'lucide-react';

interface Hotspot {
  yaw: number; // degrees -180 to 180
  pitch: number; // degrees -45 to 45
  title: string;
  description: string;
}

interface PanoramaViewerProps {
  imageUrl: string;
  roomName: string;
  lowDataMode?: boolean;
}

export const PanoramaViewer: React.FC<PanoramaViewerProps> = ({
  imageUrl,
  roomName,
  lowDataMode = false,
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [yaw, setYaw] = useState(0); // horizontal degrees
  const [pitch, setPitch] = useState(0); // vertical degrees
  const [fov, setFov] = useState(75); // field of view
  const [activeHotspot, setActiveHotspot] = useState<Hotspot | null>(null);
  const [isAutoRotating, setIsAutoRotating] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const animFrameIdRef = useRef<number | null>(null);

  // Default interactive room hotspots
  const hotspots: Hotspot[] = [
    {
      yaw: 25,
      pitch: -5,
      title: 'King Orthopedic Bed',
      description: 'Handcrafted hardwood bed frame with 14-inch pocket-spring orthopedic mattress.',
    },
    {
      yaw: -60,
      pitch: 15,
      title: 'Dual-Inverter AC',
      description: 'Continuous cooling powered by hotel’s 24/7 dedicated heavy-duty generator.',
    },
    {
      yaw: 110,
      pitch: -15,
      title: 'Mini Fridge & Tea Bar',
      description: 'Stocked with bottled water, electric kettle, and complimentary beverages.',
    },
    {
      yaw: -130,
      pitch: 0,
      title: 'Workstation & Smart TV',
      description: '55-inch DSTV Premium TV and work desk with high-speed fiber Wi-Fi.',
    },
  ];

  const handleStartLoading = () => {
    setIsLoading(true);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;
    img.onload = () => {
      imageRef.current = img;
      setIsLoading(false);
      setIsLoaded(true);
    };
    img.onerror = () => {
      setIsLoading(false);
      // Fallback: still show loaded with gradient
      setIsLoaded(true);
    };
  };

  // Render equirectangular panoramic slice onto canvas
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
      // Cylinder/spherical mapping approximation for smooth 60fps low-overhead mobile rendering
      // Normalize yaw to 0..360
      const normYaw = ((yaw % 360) + 360) % 360;
      const imgW = img.naturalWidth;
      const imgH = img.naturalHeight;

      // Source X offset based on yaw
      const srcX = (normYaw / 360) * imgW;
      // Source Y offset based on pitch (-45 to 45 mapped to vertical window)
      const pitchRatio = (pitch + 45) / 90;
      const srcY = Math.max(0, Math.min(imgH * 0.4, (1 - pitchRatio) * (imgH * 0.3)));
      const viewSliceW = (fov / 120) * (imgW * 0.5);
      const viewSliceH = (fov / 120) * (imgH * 0.6);

      // Draw primary slice
      const remainingW = imgW - srcX;
      if (srcX + viewSliceW <= imgW) {
        ctx.drawImage(img, srcX, srcY, viewSliceW, viewSliceH, 0, 0, width, height);
      } else {
        // Wrap around texture boundary
        const slice1W = remainingW;
        const slice2W = viewSliceW - slice1W;
        const dest1W = (slice1W / viewSliceW) * width;
        const dest2W = width - dest1W;

        ctx.drawImage(img, srcX, srcY, slice1W, viewSliceH, 0, 0, dest1W, height);
        ctx.drawImage(img, 0, srcY, slice2W, viewSliceH, dest1W, 0, dest2W, height);
      }
    } else {
      // Atmospheric fallback canvas gradient
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#1b4332');
      grad.addColorStop(0.5, '#2d6a4f');
      grad.addColorStop(1, '#1b4332');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Render interactive pulse hotspots in 360 view
    hotspots.forEach((hs) => {
      // Calculate angular distance from current yaw & pitch
      let diffYaw = hs.yaw - yaw;
      while (diffYaw < -180) diffYaw += 360;
      while (diffYaw > 180) diffYaw -= 360;

      const diffPitch = hs.pitch - pitch;

      // Check if within visible field of view
      const halfFov = fov / 2;
      if (Math.abs(diffYaw) < halfFov && Math.abs(diffPitch) < halfFov * 0.7) {
        const screenX = width / 2 + (diffYaw / halfFov) * (width / 2);
        const screenY = height / 2 - (diffPitch / (halfFov * 0.7)) * (height / 2);

        // Draw pulsing beacon
        ctx.save();
        ctx.beginPath();
        ctx.arc(screenX, screenY, 14, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(233, 216, 166, 0.35)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(screenX, screenY, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#fdfbf7';
        ctx.strokeStyle = '#1b4332';
        ctx.lineWidth = 2.5;
        ctx.fill();
        ctx.stroke();

        // Label pill
        ctx.font = '600 11px system-ui, sans-serif';
        ctx.fillStyle = 'rgba(27, 67, 50, 0.9)';
        const textWidth = ctx.measureText(hs.title).width;
        ctx.fillRect(screenX - textWidth / 2 - 6, screenY + 12, textWidth + 12, 20);
        ctx.fillStyle = '#fdfbf7';
        ctx.textAlign = 'center';
        ctx.fillText(hs.title, screenX, screenY + 26);
        ctx.restore();
      }
    });
  }, [yaw, pitch, fov, hotspots]);

  useEffect(() => {
    if (!isLoaded) return;
    renderFrame();
  }, [isLoaded, renderFrame]);

  // Auto-rotation effect
  useEffect(() => {
    if (!isAutoRotating || !isLoaded) return;
    const interval = setInterval(() => {
      setYaw((prev) => (prev + 0.3) % 360);
    }, 30);
    return () => clearInterval(interval);
  }, [isAutoRotating, isLoaded]);

  // Pointer drag event handlers (touch + mouse)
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
    <div
      ref={containerRef}
      className="relative w-full rounded-2xl overflow-hidden bg-neutral-900 border border-emerald-950/20 shadow-md select-none"
      style={{ height: isFullscreen ? '100vh' : '360px' }}
      aria-label={`360 Panorama viewer for ${roomName}`}
    >
      {!isLoaded ? (
        // Low-data Friendly Gate Screen
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center bg-stone-900/90 text-stone-100">
          <div className="w-16 h-16 mb-4 rounded-full bg-emerald-800/40 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Eye className="w-8 h-8" />
          </div>
          <span className="px-3 py-1 mb-2 text-xs font-semibold tracking-wider uppercase rounded-full bg-emerald-900/60 text-emerald-300 border border-emerald-600/30">
            360° Virtual Tour
          </span>
          <h4 className="text-lg font-bold text-stone-100 max-w-sm mb-1">
            Experience {roomName} in 360°
          </h4>
          <p className="text-xs text-stone-300 max-w-xs mb-5">
            {lowDataMode
              ? 'Low-Data Mode active. Tap below to download the interactive 360° panoramic room tour (~1.1 MB).'
              : 'Drag to inspect bed, air conditioning, workspace, and appliances like Street View.'}
          </p>

          <button
            onClick={handleStartLoading}
            disabled={isLoading}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-emerald-700 hover:bg-emerald-600 text-stone-50 shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            {isLoading ? (
              <>
                <RotateCw className="w-4 h-4 animate-spin" />
                <span>Buffering 360° Room...</span>
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                <span>Launch 360° Room Tour</span>
              </>
            )}
          </button>
        </div>
      ) : (
        // Active 360 Interactive Canvas
        <div
          className="relative w-full h-full cursor-grab active:cursor-grabbing"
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
            width={800}
            height={450}
            className="w-full h-full object-cover block"
          />

          {/* Compass / Orientation Indicator */}
          <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium text-stone-200 border border-stone-700/60 flex items-center gap-1.5 shadow">
            <Compass
              className="w-4 h-4 text-emerald-400 transition-transform duration-100"
              style={{ transform: `rotate(${-yaw}deg)` }}
            />
            <span>{Math.round(((yaw % 360) + 360) % 360)}° Panorama</span>
          </div>

          {/* Control overlay */}
          <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-stone-900/80 backdrop-blur-md p-1 rounded-xl border border-stone-700/60 shadow">
            <button
              onClick={() => setIsAutoRotating(!isAutoRotating)}
              aria-label="Toggle auto rotation"
              className={`p-2 rounded-lg text-xs font-medium transition-colors ${
                isAutoRotating
                  ? 'bg-emerald-600 text-white'
                  : 'text-stone-300 hover:text-white hover:bg-stone-800'
              }`}
            >
              <RotateCw className={`w-4 h-4 ${isAutoRotating ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={() => setFov((prev) => Math.max(50, prev - 10))}
              aria-label="Zoom in"
              className="p-2 rounded-lg text-stone-300 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={() => setFov((prev) => Math.min(95, prev + 10))}
              aria-label="Zoom out"
              className="p-2 rounded-lg text-stone-300 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={toggleFullscreen}
              aria-label="Toggle fullscreen"
              className="p-2 rounded-lg text-stone-300 hover:text-white hover:bg-stone-800 transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Drag instruction overlay bar */}
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-stone-900/85 backdrop-blur-md px-4 py-1.5 rounded-full text-xs text-stone-200 border border-stone-700/50 flex items-center gap-2 pointer-events-none shadow">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span>Drag horizontally to look 360° around room</span>
          </div>

          {/* Hotspots Info Drawer / Pill */}
          <div className="absolute top-14 left-3 right-3 flex flex-wrap gap-1.5 pointer-events-auto">
            {hotspots.map((hs) => (
              <button
                key={hs.title}
                onClick={() => {
                  setYaw(hs.yaw);
                  setPitch(hs.pitch);
                  setActiveHotspot(hs);
                }}
                className={`text-[11px] px-2.5 py-1 rounded-full border transition-all ${
                  activeHotspot?.title === hs.title
                    ? 'bg-emerald-600 text-white border-emerald-400 font-bold shadow'
                    : 'bg-stone-900/70 text-stone-300 border-stone-700/70 hover:bg-stone-800'
                }`}
              >
                📍 {hs.title}
              </button>
            ))}
          </div>

          {/* Active hotspot detail card popup */}
          {activeHotspot && (
            <div className="absolute bottom-12 left-4 right-4 bg-stone-900/95 backdrop-blur-lg border border-emerald-600/40 p-3.5 rounded-xl shadow-2xl text-stone-100 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wide">
                  Room Feature Detail
                </span>
                <button
                  onClick={() => setActiveHotspot(null)}
                  className="text-stone-400 hover:text-white text-xs px-2 py-0.5 rounded bg-stone-800"
                >
                  Close
                </button>
              </div>
              <p className="font-semibold text-sm text-stone-100">{activeHotspot.title}</p>
              <p className="text-xs text-stone-300 mt-0.5">{activeHotspot.description}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

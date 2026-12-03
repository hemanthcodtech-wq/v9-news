import React, { useState, useEffect, useRef } from 'react';
import { Scissors, Move, Maximize } from 'lucide-react';
import { cn } from "../UiContext";

interface ClippingOverlayProps {
  rect: { x: number, y: number, w: number, h: number };
  onChange: (rect: { x: number, y: number, w: number, h: number }) => void;
  onCapture: () => void;
}

type ResizeHandle = 'nw' | 'ne' | 'sw' | 'se' | 'n' | 's' | 'e' | 'w';

const ClippingOverlay = ({ rect, onChange, onCapture }: ClippingOverlayProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<ResizeHandle | null>(null);
  const startPos = useRef({ x: 0, y: 0, rect: { ...rect } });

  const handleMouseDown = (e: React.MouseEvent, type: 'move' | ResizeHandle) => {
    e.stopPropagation();
    if (type === 'move') {
      setIsDragging(true);
    } else {
      setResizeHandle(type);
    }
    startPos.current = { 
      x: e.clientX, 
      y: e.clientY, 
      rect: { ...rect } 
    };
  };

  const handleTouchStart = (e: React.TouchEvent, type: 'move' | ResizeHandle) => {
    e.stopPropagation();
    if (type === 'move') {
      setIsDragging(true);
    } else {
      setResizeHandle(type);
    }
    startPos.current = { 
      x: e.touches[0].clientX, 
      y: e.touches[0].clientY, 
      rect: { ...rect } 
    };
  };

  useEffect(() => {
    const handleMove = (clientX: number, clientY: number) => {
      if (!isDragging && !resizeHandle) return;

      const dx = ((clientX - startPos.current.x) / window.innerWidth) * 100;
      const dy = ((clientY - startPos.current.y) / window.innerHeight) * 100;

      const newRect = { ...startPos.current.rect };

      if (isDragging) {
        newRect.x = Math.max(0, Math.min(100 - newRect.w, startPos.current.rect.x + dx));
        newRect.y = Math.max(0, Math.min(100 - newRect.h, startPos.current.rect.y + dy));
      } else if (resizeHandle) {
        if (resizeHandle.includes('n')) {
          const deltaY = Math.min(dy, startPos.current.rect.h - 5);
          newRect.y = Math.max(0, startPos.current.rect.y + deltaY);
          newRect.h = startPos.current.rect.h - (newRect.y - startPos.current.rect.y);
        }
        if (resizeHandle.includes('s')) {
          newRect.h = Math.max(5, Math.min(100 - startPos.current.rect.y, startPos.current.rect.h + dy));
        }
        if (resizeHandle.includes('w')) {
          const deltaX = Math.min(dx, startPos.current.rect.w - 5);
          newRect.x = Math.max(0, startPos.current.rect.x + deltaX);
          newRect.w = startPos.current.rect.w - (newRect.x - startPos.current.rect.x);
        }
        if (resizeHandle.includes('e')) {
          newRect.w = Math.max(5, Math.min(100 - startPos.current.rect.x, startPos.current.rect.w + dx));
        }
      }

      onChange(newRect);
    };

    const onMouseMove = (e: MouseEvent) => handleMove(e.clientX, e.clientY);
    const onTouchMove = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      handleMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    const handleStop = () => {
      setIsDragging(false);
      setResizeHandle(null);
    };

    if (isDragging || resizeHandle) {
      window.addEventListener('mousemove', onMouseMove);
      window.addEventListener('mouseup', handleStop);
      window.addEventListener('touchmove', onTouchMove, { passive: false });
      window.addEventListener('touchend', handleStop);
    }

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', handleStop);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', handleStop);
    };
  }, [isDragging, resizeHandle, onChange]);

  return (
    <div className="absolute inset-0 z-10 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 bg-black/40" style={{ 
        clipPath: `polygon(0% 0%, 0% 100%, ${rect.x}% 100%, ${rect.x}% ${rect.y}%, ${rect.x + rect.w}% ${rect.y}%, ${rect.x + rect.w}% ${rect.y + rect.h}%, ${rect.x}% ${rect.y + rect.h}%, ${rect.x}% 100%, 100% 100%, 100% 0%)` 
      }} />

      <div 
        className="absolute border-2 border-star-red pointer-events-auto"
        style={{ 
          left: `${rect.x}%`, 
          top: `${rect.y}%`, 
          width: `${rect.w}%`, 
          height: `${rect.h}%` 
        }}
      >
        <div 
          className="absolute inset-0 cursor-move flex items-center justify-center bg-star-red/5 hover:bg-star-red/10 transition-colors"
          onMouseDown={(e) => handleMouseDown(e, 'move')}
          onTouchStart={(e) => handleTouchStart(e, 'move')}
        >
          <Move className="text-white opacity-40 drop-shadow-lg" size={32} />
        </div>

        {/* Corner Handles */}
        <div 
          onMouseDown={(e) => handleMouseDown(e, 'nw')} 
          onTouchStart={(e) => handleTouchStart(e, 'nw')}
          className="absolute -left-1.5 -top-1.5 w-6 h-6 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-20 group"
        >
          <div className="w-3 h-3 bg-white border-2 border-star-red rounded-full cursor-nw-resize" />
        </div>
        <div 
          onMouseDown={(e) => handleMouseDown(e, 'ne')} 
          onTouchStart={(e) => handleTouchStart(e, 'ne')}
          className="absolute -right-1.5 -top-1.5 w-6 h-6 translate-x-1/2 -translate-y-1/2 flex items-center justify-center z-20 group"
        >
          <div className="w-3 h-3 bg-white border-2 border-star-red rounded-full cursor-ne-resize" />
        </div>
        <div 
          onMouseDown={(e) => handleMouseDown(e, 'sw')} 
          onTouchStart={(e) => handleTouchStart(e, 'sw')}
          className="absolute -left-1.5 -bottom-1.5 w-6 h-6 -translate-x-1/2 translate-y-1/2 flex items-center justify-center z-20 group"
        >
          <div className="w-3 h-3 bg-white border-2 border-star-red rounded-full cursor-sw-resize" />
        </div>
        <div 
          onMouseDown={(e) => handleMouseDown(e, 'se')} 
          onTouchStart={(e) => handleTouchStart(e, 'se')}
          className="absolute -right-1.5 -bottom-1.5 w-6 h-6 translate-x-1/2 translate-y-1/2 flex items-center justify-center z-20 group"
        >
          <div className="w-3 h-3 bg-white border-2 border-star-red rounded-full cursor-se-resize" />
        </div>

        {/* Side Handles */}
        <div 
          onMouseDown={(e) => handleMouseDown(e, 'n')} 
          onTouchStart={(e) => handleTouchStart(e, 'n')}
          className="absolute left-1/2 -translate-x-1/2 -top-1.5 w-12 h-6 -translate-y-1/2 flex items-center justify-center z-20"
        >
          <div className="w-8 h-1.5 bg-star-red rounded-full cursor-n-resize" />
        </div>
        <div 
          onMouseDown={(e) => handleMouseDown(e, 's')} 
          onTouchStart={(e) => handleTouchStart(e, 's')}
          className="absolute left-1/2 -translate-x-1/2 -bottom-1.5 w-12 h-6 translate-y-1/2 flex items-center justify-center z-20"
        >
          <div className="w-8 h-1.5 bg-star-red rounded-full cursor-s-resize" />
        </div>
        <div 
          onMouseDown={(e) => handleMouseDown(e, 'e')} 
          onTouchStart={(e) => handleTouchStart(e, 'e')}
          className="absolute top-1/2 -translate-y-1/2 -right-1.5 w-6 h-12 translate-x-1/2 flex items-center justify-center z-20"
        >
          <div className="w-1.5 h-8 bg-star-red rounded-full cursor-e-resize" />
        </div>
        <div 
          onMouseDown={(e) => handleMouseDown(e, 'w')} 
          onTouchStart={(e) => handleTouchStart(e, 'w')}
          className="absolute top-1/2 -translate-y-1/2 -left-1.5 w-6 h-12 -translate-x-1/2 flex items-center justify-center z-20"
        >
          <div className="w-1.5 h-8 bg-star-red rounded-full cursor-w-resize" />
        </div>


        <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white rounded-2xl p-2 shadow-2xl border border-slate-100 whitespace-nowrap">
          <button 
            onClick={onCapture}
            className="flex items-center gap-2 px-4 py-2 bg-star-red text-white rounded-xl text-xs font-black shadow-lg shadow-red-500/20 hover:bg-red-600 transition-all active:scale-95"
          >
            <Scissors size={14} /> CAPTURE CLIP
          </button>
        </div>
      </div>
    </div>
  );
};

export default ClippingOverlay;

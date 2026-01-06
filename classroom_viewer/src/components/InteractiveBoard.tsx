import React, { useRef, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface InteractiveBoardProps {
  width?: string;
  className?: string;
}

const InteractiveBoard: React.FC<InteractiveBoardProps> = ({ width = '33%', className = '' }) => {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState('#000000');
  const [lineWidth, setLineWidth] = useState(3);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');

  // Initialize canvas size
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current && canvasRef.current) {
        const { width, height } = containerRef.current.getBoundingClientRect();
        // Save current content
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvasRef.current.width;
        tempCanvas.height = canvasRef.current.height;
        const tempCtx = tempCanvas.getContext('2d');
        if (tempCtx) tempCtx.drawImage(canvasRef.current, 0, 0);

        // Resize
        canvasRef.current.width = width;
        canvasRef.current.height = height;

        // Restore content if needed, but for now we might clear on resize to avoid distortion
        // or re-draw logic would be needed.
        // For simple implementation, we accept clearing or simple preservation.
        const ctx = canvasRef.current.getContext('2d');
        if (ctx && tempCtx) {
          ctx.drawImage(tempCanvas, 0, 0);
        }
      }
    };

    // Initial resize after a small delay to ensure container is rendered
    setTimeout(handleResize, 100);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    setIsDrawing(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { offsetX, offsetY } = getCoordinates(e, canvas);
    ctx.beginPath();
    ctx.moveTo(offsetX, offsetY);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? lineWidth * 5 : lineWidth;
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { offsetX, offsetY } = getCoordinates(e, canvas);
    ctx.lineTo(offsetX, offsetY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.closePath();
    }
  };

  const getCoordinates = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }

    const rect = canvas.getBoundingClientRect();
    return {
      offsetX: clientX - rect.left,
      offsetY: clientY - rect.top
    };
  };

  const clearBoard = () => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
  };

  const colors = ['#000000', '#FF0000', '#0000FF', '#008000', '#FFA500'];

  return (
    <div
      ref={containerRef}
      className={`bg-white h-full flex flex-col border-l border-gray-200 shadow-lg ${className}`}
      style={{ width }}
    >
      {/* Toolbar */}
      <div className="p-2 bg-gray-50 border-b border-gray-200 flex flex-wrap gap-2 items-center justify-center">
        {/* Tools */}
        <div className="flex gap-1 bg-white p-1 rounded-lg shadow-sm border border-gray-200">
          <button
            onClick={() => setTool('pen')}
            className={`p-2 rounded hover:bg-gray-100 ${tool === 'pen' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
            title={t('board.pen')}
          >
            ✏️
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-2 rounded hover:bg-gray-100 ${tool === 'eraser' ? 'bg-blue-100 text-blue-600' : 'text-gray-600'}`}
            title={t('board.eraser')}
          >
            🧹
          </button>
          <button
            onClick={clearBoard}
            className="p-2 rounded hover:bg-red-50 text-red-500"
            title={t('board.clear')}
          >
            🗑️
          </button>
        </div>

        {/* Colors */}
        <div className="flex gap-1 bg-white p-1 rounded-lg shadow-sm border border-gray-200">
          {colors.map((c) => (
            <button
              key={c}
              onClick={() => {
                setColor(c);
                setTool('pen');
              }}
              className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 ${color === c && tool === 'pen' ? 'border-gray-400 scale-110' : 'border-transparent'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        {/* Line Width */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-lg shadow-sm border border-gray-200 px-2">
          <div className="w-2 h-2 rounded-full bg-black" />
          <input
            type="range"
            min="1"
            max="20"
            value={lineWidth}
            onChange={(e) => setLineWidth(parseInt(e.target.value))}
            className="w-20 accent-school-green"
          />
          <div className="w-4 h-4 rounded-full bg-black" />
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 relative bg-white cursor-crosshair overflow-hidden">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="touch-none absolute inset-0"
        />
      </div>
    </div>
  );
};

export default InteractiveBoard;

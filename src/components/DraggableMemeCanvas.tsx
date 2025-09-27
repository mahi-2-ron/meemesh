import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle } from 'react';

export interface TextLayer {
  id: string;
  text: string;
  x: number;
  y: number;
  fontSize: number;
  color: string;
  strokeColor: string;
  strokeWidth: number;
  isDragging?: boolean;
}

interface DraggableMemeCanvasProps {
  imageUrl: string | null;
  textLayers: TextLayer[];
  onTextLayerUpdate: (layers: TextLayer[]) => void;
  selectedLayerId: string | null;
  onLayerSelect: (layerId: string | null) => void;
}

export interface DraggableMemeCanvasRef {
  downloadMeme: () => void;
}

const DraggableMemeCanvas = forwardRef<DraggableMemeCanvasRef, DraggableMemeCanvasProps>(
  ({ imageUrl, textLayers, onTextLayerUpdate, selectedLayerId, onLayerSelect }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 });

    useImperativeHandle(ref, () => ({
      downloadMeme: () => {
        if (canvasRef.current) {
          const link = document.createElement('a');
          link.download = 'meme.png';
          link.href = canvasRef.current.toDataURL();
          link.click();
        }
      }
    }));

    const getMousePos = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      
      return {
        x: (e.clientX - rect.left) * scaleX,
        y: (e.clientY - rect.top) * scaleY
      };
    };

    const getTextAtPosition = (x: number, y: number): TextLayer | null => {
      const ctx = canvasRef.current?.getContext('2d');
      if (!ctx) return null;

      // Check each text layer (reverse order for top-most first)
      for (let i = textLayers.length - 1; i >= 0; i--) {
        const layer = textLayers[i];
        ctx.font = `bold ${layer.fontSize}px Impact, Arial Black, sans-serif`;
        const metrics = ctx.measureText(layer.text);
        const textWidth = metrics.width;
        const textHeight = layer.fontSize;

        // Check if click is within text bounds
        if (
          x >= layer.x - textWidth / 2 &&
          x <= layer.x + textWidth / 2 &&
          y >= layer.y - textHeight / 2 &&
          y <= layer.y + textHeight / 2
        ) {
          return layer;
        }
      }
      return null;
    };

    const handleMouseDown = (e: MouseEvent) => {
      e.preventDefault();
      const pos = getMousePos(e);
      const clickedLayer = getTextAtPosition(pos.x, pos.y);
      
      if (clickedLayer) {
        setIsDragging(true);
        setDragStart({ x: pos.x - clickedLayer.x, y: pos.y - clickedLayer.y });
        onLayerSelect(clickedLayer.id);
      } else {
        onLayerSelect(null);
      }
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !selectedLayerId) return;
      
      const pos = getMousePos(e);
      const updatedLayers = textLayers.map(layer => {
        if (layer.id === selectedLayerId) {
          return {
            ...layer,
            x: pos.x - dragStart.x,
            y: pos.y - dragStart.y
          };
        }
        return layer;
      });
      
      onTextLayerUpdate(updatedLayers);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    const drawMeme = () => {
      const canvas = canvasRef.current;
      const image = imageRef.current;
      
      if (!canvas || !image || !image.complete) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size to match display while maintaining aspect ratio
      const displayWidth = 600;
      const aspectRatio = image.naturalHeight / image.naturalWidth;
      const displayHeight = displayWidth * aspectRatio;
      
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.style.width = `${displayWidth}px`;
      canvas.style.height = `${displayHeight}px`;
      
      setCanvasSize({ width: canvas.width, height: canvas.height });

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw image
      ctx.drawImage(image, 0, 0);

      // Draw text layers
      textLayers.forEach(layer => {
        ctx.font = `bold ${layer.fontSize}px Impact, Arial Black, sans-serif`;
        ctx.fillStyle = layer.color;
        ctx.strokeStyle = layer.strokeColor;
        ctx.lineWidth = layer.strokeWidth;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Draw stroke first, then fill
        ctx.strokeText(layer.text, layer.x, layer.y);
        ctx.fillText(layer.text, layer.x, layer.y);

        // Draw selection indicator
        if (layer.id === selectedLayerId) {
          const metrics = ctx.measureText(layer.text);
          const textWidth = metrics.width;
          const textHeight = layer.fontSize;
          
          ctx.strokeStyle = '#ff6b6b';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.strokeRect(
            layer.x - textWidth / 2 - 10,
            layer.y - textHeight / 2 - 10,
            textWidth + 20,
            textHeight + 20
          );
          ctx.setLineDash([]);
        }
      });
    };

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      canvas.addEventListener('mousedown', handleMouseDown);
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);

      return () => {
        canvas.removeEventListener('mousedown', handleMouseDown);
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }, [isDragging, selectedLayerId, textLayers, dragStart]);

    useEffect(() => {
      if (imageUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (imageRef.current) {
            drawMeme();
          }
        };
        img.src = imageUrl;
        if (imageRef.current) {
          imageRef.current.src = imageUrl;
        }
      }
    }, [imageUrl]);

    useEffect(() => {
      if (imageUrl) {
        drawMeme();
      }
    }, [textLayers, selectedLayerId]);

    return (
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto rounded-lg shadow-card border border-border cursor-pointer"
          style={{ display: imageUrl ? 'block' : 'none' }}
        />
        {imageUrl && (
          <img
            ref={imageRef}
            src={imageUrl}
            alt="Meme"
            className="hidden"
            onLoad={drawMeme}
          />
        )}
        {!imageUrl && (
          <div className="w-full h-96 bg-muted rounded-lg border-2 border-dashed border-border flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-4">🖼️</div>
              <p className="text-muted-foreground">Select an image to start creating your meme</p>
            </div>
          </div>
        )}
        
        {/* Instructions overlay */}
        {imageUrl && textLayers.length === 0 && (
          <div className="absolute top-4 left-4 bg-black/80 text-white px-3 py-2 rounded-lg text-sm animate-fade-in">
            💡 Click "Add Text Layer" to start adding captions!
          </div>
        )}
        
        {imageUrl && textLayers.length > 0 && !selectedLayerId && (
          <div className="absolute top-4 left-4 bg-black/80 text-white px-3 py-2 rounded-lg text-sm animate-fade-in">
            🖱️ Click on any text to select and drag it around!
          </div>
        )}
      </div>
    );
  }
);

DraggableMemeCanvas.displayName = 'DraggableMemeCanvas';

export default DraggableMemeCanvas;
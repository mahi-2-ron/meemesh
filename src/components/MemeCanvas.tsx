import React, { useRef, useEffect, forwardRef, useImperativeHandle } from 'react';

interface MemeCanvasProps {
  imageUrl: string | null;
  topText: string;
  bottomText: string;
}

export interface MemeCanvasRef {
  downloadMeme: () => void;
}

const MemeCanvas = forwardRef<MemeCanvasRef, MemeCanvasProps>(
  ({ imageUrl, topText, bottomText }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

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

    const drawMeme = () => {
      const canvas = canvasRef.current;
      const image = imageRef.current;
      
      if (!canvas || !image) return;

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Set canvas size to match image
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw image
      ctx.drawImage(image, 0, 0);

      // Set text properties
      const fontSize = Math.max(canvas.width / 20, 20);
      ctx.font = `bold ${fontSize}px Impact, Arial Black, sans-serif`;
      ctx.fillStyle = 'white';
      ctx.strokeStyle = 'black';
      ctx.lineWidth = fontSize / 15;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';

      // Draw top text
      if (topText) {
        const lines = wrapText(ctx, topText.toUpperCase(), canvas.width - 20);
        lines.forEach((line, index) => {
          const y = 20 + (index * fontSize * 1.2);
          ctx.strokeText(line, canvas.width / 2, y);
          ctx.fillText(line, canvas.width / 2, y);
        });
      }

      // Draw bottom text
      if (bottomText) {
        ctx.textBaseline = 'bottom';
        const lines = wrapText(ctx, bottomText.toUpperCase(), canvas.width - 20);
        lines.forEach((line, index) => {
          const y = canvas.height - 20 - ((lines.length - 1 - index) * fontSize * 1.2);
          ctx.strokeText(line, canvas.width / 2, y);
          ctx.fillText(line, canvas.width / 2, y);
        });
      }
    };

    const wrapText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number) => {
      const words = text.split(' ');
      const lines: string[] = [];
      let currentLine = words[0];

      for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + ' ' + word).width;
        if (width < maxWidth) {
          currentLine += ' ' + word;
        } else {
          lines.push(currentLine);
          currentLine = word;
        }
      }
      lines.push(currentLine);
      return lines;
    };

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
    }, [topText, bottomText, imageUrl]);

    return (
      <div className="relative">
        <canvas
          ref={canvasRef}
          className="max-w-full h-auto rounded-lg shadow-card border border-border"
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
      </div>
    );
  }
);

MemeCanvas.displayName = 'MemeCanvas';

export default MemeCanvas;
import React, { useState, useRef } from 'react';
import DraggableMemeCanvas, { DraggableMemeCanvasRef, TextLayer } from './DraggableMemeCanvas';
import EnhancedMemeControls from './EnhancedMemeControls';

const EnhancedMemeGenerator: React.FC = () => {
  const [textLayers, setTextLayers] = useState<TextLayer[]>([]);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
  const canvasRef = useRef<DraggableMemeCanvasRef>(null);

  const handleImageUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    // Reset text layers when changing image
    setTextLayers([]);
    setSelectedLayerId(null);
  };

  const handleTemplateSelect = (templateUrl: string) => {
    setImageUrl(templateUrl);
    // Reset text layers when changing template
    setTextLayers([]);
    setSelectedLayerId(null);
  };

  const handleDownload = () => {
    canvasRef.current?.downloadMeme();
  };

  return (
    <div className="min-h-screen bg-gradient-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-6xl font-bold bg-gradient-primary bg-clip-text text-transparent mb-4">
            Meme Generator 2.0
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            🎯 Drag & drop text anywhere • ✨ AI-powered captions • 🎨 Multiple text layers
          </p>
          <div className="flex justify-center gap-4 mt-4 text-sm text-muted-foreground">
            <span className="bg-muted px-3 py-1 rounded-full">🖱️ Click & Drag Text</span>
            <span className="bg-muted px-3 py-1 rounded-full">🤖 AI Suggestions</span>
            <span className="bg-muted px-3 py-1 rounded-full">📱 Mobile Friendly</span>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Meme Preview */}
          <div className="order-2 lg:order-1">
            <div className="sticky top-8">
              <DraggableMemeCanvas
                ref={canvasRef}
                imageUrl={imageUrl}
                textLayers={textLayers}
                onTextLayerUpdate={setTextLayers}
                selectedLayerId={selectedLayerId}
                onLayerSelect={setSelectedLayerId}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="order-1 lg:order-2">
            <EnhancedMemeControls
              textLayers={textLayers}
              onTextLayersChange={setTextLayers}
              selectedLayerId={selectedLayerId}
              onLayerSelect={setSelectedLayerId}
              onImageUpload={handleImageUpload}
              onTemplateSelect={handleTemplateSelect}
              onDownload={handleDownload}
              hasImage={!!imageUrl}
              currentTemplate={imageUrl}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-muted-foreground">
          <div className="max-w-2xl mx-auto">
            <p className="mb-4">🚀 Create viral memes with drag & drop text and AI-powered captions!</p>
            <div className="flex justify-center gap-6 text-xs">
              <span>✨ AI-Generated Captions</span>
              <span>🎨 Unlimited Text Layers</span>
              <span>📱 Works on Mobile</span>
              <span>⚡ Instant Download</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedMemeGenerator;
import React, { useState, useRef } from 'react';
import MemeCanvas, { MemeCanvasRef } from './MemeCanvas';
import MemeControls from './MemeControls';

const MemeGenerator: React.FC = () => {
  const [topText, setTopText] = useState('');
  const [bottomText, setBottomText] = useState('');
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const canvasRef = useRef<MemeCanvasRef>(null);

  const handleImageUpload = (file: File) => {
    const url = URL.createObjectURL(file);
    setImageUrl(url);
  };

  const handleTemplateSelect = (templateUrl: string) => {
    setImageUrl(templateUrl);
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
            Meme Generator
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Create viral memes in seconds! Choose a template or upload your own image, add some text, and share the laughs.
          </p>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {/* Meme Preview */}
          <div className="order-2 lg:order-1">
            <div className="sticky top-8">
              <MemeCanvas
                ref={canvasRef}
                imageUrl={imageUrl}
                topText={topText}
                bottomText={bottomText}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="order-1 lg:order-2">
            <MemeControls
              topText={topText}
              bottomText={bottomText}
              onTopTextChange={setTopText}
              onBottomTextChange={setBottomText}
              onImageUpload={handleImageUpload}
              onTemplateSelect={handleTemplateSelect}
              onDownload={handleDownload}
              hasImage={!!imageUrl}
            />
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-muted-foreground">
          <p>Made with ❤️ for meme lovers everywhere</p>
        </div>
      </div>
    </div>
  );
};

export default MemeGenerator;
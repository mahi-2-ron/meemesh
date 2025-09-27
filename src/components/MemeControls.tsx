import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Upload, Download, Image as ImageIcon } from 'lucide-react';

// Import meme templates
import distractedBoyfriend from '@/assets/meme-templates/distracted-boyfriend.jpg';
import drakePointing from '@/assets/meme-templates/drake-pointing.jpg';
import womanYellingCat from '@/assets/meme-templates/woman-yelling-cat.jpg';

interface MemeControlsProps {
  topText: string;
  bottomText: string;
  onTopTextChange: (text: string) => void;
  onBottomTextChange: (text: string) => void;
  onImageUpload: (file: File) => void;
  onTemplateSelect: (templateUrl: string) => void;
  onDownload: () => void;
  hasImage: boolean;
}

const memeTemplates = [
  { id: 'distracted', name: 'Distracted Boyfriend', image: distractedBoyfriend },
  { id: 'drake', name: 'Drake Pointing', image: drakePointing },
  { id: 'yelling-cat', name: 'Woman Yelling at Cat', image: womanYellingCat },
];

const MemeControls: React.FC<MemeControlsProps> = ({
  topText,
  bottomText,
  onTopTextChange,
  onBottomTextChange,
  onImageUpload,
  onTemplateSelect,
  onDownload,
  hasImage,
}) => {
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Image Upload Section */}
      <Card className="bg-card border-border shadow-card">
        <CardContent className="p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Choose Your Image</h3>
            
            {/* Custom Upload Button */}
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <Button variant="secondary" className="w-full transition-smooth hover:shadow-glow">
                <Upload className="w-4 h-4 mr-2" />
                Upload Custom Image
              </Button>
            </div>
            
            {/* Popular Templates */}
            <div>
              <h4 className="text-sm font-medium mb-3 text-muted-foreground">Popular Templates</h4>
              <div className="grid grid-cols-3 gap-3">
                {memeTemplates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => onTemplateSelect(template.image)}
                    className="group relative overflow-hidden rounded-lg border border-border hover:border-primary transition-smooth"
                  >
                    <img
                      src={template.image}
                      alt={template.name}
                      className="w-full h-20 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Text Controls */}
      <Card className="bg-card border-border shadow-card">
        <CardContent className="p-6">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-foreground">Add Your Text</h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="topText" className="text-sm font-medium text-foreground">
                  Top Text
                </Label>
                <Input
                  id="topText"
                  value={topText}
                  onChange={(e) => onTopTextChange(e.target.value)}
                  placeholder="Enter top text..."
                  className="mt-2 bg-input border-border focus:ring-primary focus:border-primary transition-smooth"
                />
              </div>
              
              <div>
                <Label htmlFor="bottomText" className="text-sm font-medium text-foreground">
                  Bottom Text
                </Label>
                <Input
                  id="bottomText"
                  value={bottomText}
                  onChange={(e) => onBottomTextChange(e.target.value)}
                  placeholder="Enter bottom text..."
                  className="mt-2 bg-input border-border focus:ring-primary focus:border-primary transition-smooth"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Download Button */}
      {hasImage && (
        <Card className="bg-gradient-primary border-0 shadow-glow">
          <CardContent className="p-6">
            <Button 
              onClick={onDownload}
              variant="secondary"
              className="w-full bg-white text-black hover:bg-gray-100 font-semibold transition-bounce"
            >
              <Download className="w-4 h-4 mr-2" />
              Download Meme
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MemeControls;
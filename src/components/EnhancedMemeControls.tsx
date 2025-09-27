import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Upload, Download, Plus, Trash2, Sparkles, Loader2, Type } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import type { TextLayer } from './DraggableMemeCanvas';

// Import meme templates
import distractedBoyfriend from '@/assets/meme-templates/distracted-boyfriend.jpg';
import drakePointing from '@/assets/meme-templates/drake-pointing.jpg';
import womanYellingCat from '@/assets/meme-templates/woman-yelling-cat.jpg';

interface EnhancedMemeControlsProps {
  textLayers: TextLayer[];
  onTextLayersChange: (layers: TextLayer[]) => void;
  selectedLayerId: string | null;
  onLayerSelect: (layerId: string | null) => void;
  onImageUpload: (file: File) => void;
  onTemplateSelect: (templateUrl: string) => void;
  onDownload: () => void;
  hasImage: boolean;
  currentTemplate: string | null;
}

const memeTemplates = [
  { 
    id: 'distracted', 
    name: 'Distracted Boyfriend', 
    image: distractedBoyfriend,
    description: 'Man turning back to look at another woman while his girlfriend disapproves'
  },
  { 
    id: 'drake', 
    name: 'Drake Pointing', 
    image: drakePointing,
    description: 'Drake rejecting something in top panel, approving in bottom panel'
  },
  { 
    id: 'yelling-cat', 
    name: 'Woman Yelling at Cat', 
    image: womanYellingCat,
    description: 'Woman pointing and yelling, confused cat at dinner table'
  },
];

const EnhancedMemeControls: React.FC<EnhancedMemeControlsProps> = ({
  textLayers,
  onTextLayersChange,
  selectedLayerId,
  onLayerSelect,
  onImageUpload,
  onTemplateSelect,
  onDownload,
  hasImage,
  currentTemplate,
}) => {
  const { toast } = useToast();
  const [isGenerating, setIsGenerating] = useState(false);
  
  const selectedLayer = textLayers.find(layer => layer.id === selectedLayerId);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageUpload(file);
    }
  };

  const addNewTextLayer = () => {
    const newLayer: TextLayer = {
      id: `layer-${Date.now()}`,
      text: 'Your text here',
      x: 300,
      y: 100,
      fontSize: 60,
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 3,
    };
    
    onTextLayersChange([...textLayers, newLayer]);
    onLayerSelect(newLayer.id);
    
    toast({
      title: "Text layer added!",
      description: "Click and drag to position your text",
    });
  };

  const deleteSelectedLayer = () => {
    if (!selectedLayerId) return;
    
    const updatedLayers = textLayers.filter(layer => layer.id !== selectedLayerId);
    onTextLayersChange(updatedLayers);
    onLayerSelect(null);
    
    toast({
      title: "Text layer deleted",
      description: "Layer removed successfully",
    });
  };

  const updateSelectedLayer = (updates: Partial<TextLayer>) => {
    if (!selectedLayerId) return;
    
    const updatedLayers = textLayers.map(layer => 
      layer.id === selectedLayerId ? { ...layer, ...updates } : layer
    );
    onTextLayersChange(updatedLayers);
  };

  const generateAICaptions = async () => {
    if (!currentTemplate) {
      toast({
        title: "Select a template first",
        description: "Choose a meme template to get AI suggestions",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    
    try {
      const selectedTemplate = memeTemplates.find(t => t.image === currentTemplate);
      const templateDescription = selectedTemplate ? selectedTemplate.description : 'a meme template';
      
      const { data: functionData, error: functionError } = await supabase.functions.invoke('ai', {
        body: { 
          message: `Generate 3 funny meme captions for this template: ${templateDescription}. 
          Format as: 1. [caption] 2. [caption] 3. [caption]. 
          Keep each caption under 10 words and make them hilarious and relatable.` 
        }
      });

      if (functionError) {
        throw new Error(functionError.message || "Failed to get AI response");
      }

      const aiResponse = functionData?.response;
      
      if (!aiResponse) {
        throw new Error("No response from AI");
      }

      // Parse the AI response and extract captions
      const captions = aiResponse.match(/\d+\.\s*([^0-9]+?)(?=\d+\.|$)/g)
        ?.map((match: string) => match.replace(/^\d+\.\s*/, '').trim())
        ?.filter((caption: string) => caption.length > 0) || [];

      if (captions.length === 0) {
        throw new Error("Could not parse AI captions");
      }

      // Add the first caption as a new text layer
      const newLayer: TextLayer = {
        id: `ai-layer-${Date.now()}`,
        text: captions[0],
        x: 300,
        y: selectedTemplate?.id === 'drake' ? 150 : 100,
        fontSize: 50,
        color: '#ffffff',
        strokeColor: '#000000',
        strokeWidth: 3,
      };
      
      onTextLayersChange([...textLayers, newLayer]);
      onLayerSelect(newLayer.id);

      toast({
        title: "🎉 AI Caption Generated!",
        description: `Added: "${captions[0]}"`,
      });

      // Show other suggestions
      if (captions.length > 1) {
        setTimeout(() => {
          toast({
            title: "Other AI suggestions:",
            description: captions.slice(1).join(' • '),
          });
        }, 1000);
      }

    } catch (error) {
      console.error('Error generating AI captions:', error);
      toast({
        title: "AI Caption Failed",
        description: error instanceof Error ? error.message : 'Failed to generate captions',
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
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
                    className={`group relative overflow-hidden rounded-lg border transition-smooth ${
                      currentTemplate === template.image 
                        ? 'border-primary ring-2 ring-primary/20' 
                        : 'border-border hover:border-primary'
                    }`}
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

      {/* AI Caption Generation */}
      {hasImage && (
        <Card className="bg-gradient-primary border-0 shadow-glow">
          <CardContent className="p-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-white">✨ AI Caption Magic</h3>
              <p className="text-white/80 text-sm">
                Let AI generate hilarious captions based on your meme template!
              </p>
              <Button 
                onClick={generateAICaptions}
                disabled={isGenerating}
                className="w-full bg-white text-black hover:bg-gray-100 font-semibold transition-bounce"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating Comedy Gold...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate AI Captions
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Text Layer Management */}
      {hasImage && (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-foreground">Text Layers</h3>
                <Button onClick={addNewTextLayer} size="sm" variant="secondary">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Text Layer
                </Button>
              </div>

              {/* Text Layers List */}
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {textLayers.map((layer, index) => (
                  <div 
                    key={layer.id}
                    className={`p-3 rounded-lg border cursor-pointer transition-smooth ${
                      selectedLayerId === layer.id 
                        ? 'border-primary bg-primary/10' 
                        : 'border-border hover:border-muted-foreground'
                    }`}
                    onClick={() => onLayerSelect(layer.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Type className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-medium">Layer {index + 1}</span>
                      </div>
                      {selectedLayerId === layer.id && (
                        <Button 
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteSelectedLayer();
                          }}
                          size="sm" 
                          variant="ghost"
                          className="h-auto p-1 text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 truncate">
                      "{layer.text}"
                    </p>
                  </div>
                ))}
              </div>

              {textLayers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Type className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No text layers yet</p>
                  <p className="text-xs">Add your first text layer to get started!</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Selected Layer Editor */}
      {selectedLayer && (
        <Card className="bg-card border-border shadow-card">
          <CardContent className="p-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Edit Selected Text</h3>
              
              <div>
                <Label htmlFor="layerText" className="text-sm font-medium text-foreground">
                  Text Content
                </Label>
                <Textarea
                  id="layerText"
                  value={selectedLayer.text}
                  onChange={(e) => updateSelectedLayer({ text: e.target.value })}
                  placeholder="Enter your text..."
                  className="mt-2 bg-input border-border focus:ring-primary focus:border-primary transition-smooth min-h-[80px]"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="fontSize" className="text-sm font-medium text-foreground">
                    Size: {selectedLayer.fontSize}px
                  </Label>
                  <input
                    id="fontSize"
                    type="range"
                    min="20"
                    max="120"
                    value={selectedLayer.fontSize}
                    onChange={(e) => updateSelectedLayer({ fontSize: parseInt(e.target.value) })}
                    className="w-full mt-2"
                  />
                </div>
                
                <div>
                  <Label htmlFor="strokeWidth" className="text-sm font-medium text-foreground">
                    Outline: {selectedLayer.strokeWidth}px
                  </Label>
                  <input
                    id="strokeWidth"
                    type="range"
                    min="0"
                    max="10"
                    value={selectedLayer.strokeWidth}
                    onChange={(e) => updateSelectedLayer({ strokeWidth: parseInt(e.target.value) })}
                    className="w-full mt-2"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Download Button */}
      {hasImage && textLayers.length > 0 && (
        <Card className="bg-gradient-secondary border-0 shadow-glow">
          <CardContent className="p-6">
            <Button 
              onClick={onDownload}
              className="w-full bg-white text-black hover:bg-gray-100 font-semibold transition-bounce text-lg py-3"
            >
              <Download className="w-5 h-5 mr-2" />
              Download Your Meme
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default EnhancedMemeControls;
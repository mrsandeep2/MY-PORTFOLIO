import { useState, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Upload, X, Check, ZoomIn, ZoomOut, Move } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';

interface ProfilePhotoUploaderProps {
  currentPhoto: string | null;
  onUpload: (file: File, cropData: { x: number; y: number; scale: number }) => Promise<void>;
  uploading: boolean;
}

export default function ProfilePhotoUploader({ currentPhoto, onUpload, uploading }: ProfilePhotoUploaderProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      setScale(1);
      setPosition({ x: 0, y: 0 });
    }
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  }, [position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    const newX = e.clientX - dragStart.current.x;
    const newY = e.clientY - dragStart.current.y;
    // Limit movement range
    const limit = 100 * scale;
    setPosition({
      x: Math.max(-limit, Math.min(limit, newX)),
      y: Math.max(-limit, Math.min(limit, newY)),
    });
  }, [isDragging, scale]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  const handleCancel = () => {
    setSelectedFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleConfirm = async () => {
    if (!selectedFile) return;
    await onUpload(selectedFile, { x: position.x, y: position.y, scale });
    handleCancel();
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold">Profile Photo</h3>
      
      {/* Current Photo Display */}
      {currentPhoto && !previewUrl && (
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/50 relative">
            <img src={currentPhoto} alt="Current profile" className="w-full h-full object-cover" />
            <div className="absolute inset-0 rounded-full border-4 border-primary/30 animate-pulse" />
          </div>
          <p className="text-sm text-muted-foreground">Current photo</p>
        </div>
      )}

      {/* File Input */}
      {!previewUrl && (
        <label className="flex items-center justify-center gap-2 p-8 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-primary/50 transition-colors">
          <Upload className="w-6 h-6 text-muted-foreground" />
          <span className="text-muted-foreground">Click to select a photo</span>
          <input type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
        </label>
      )}

      {/* Circular Crop Preview */}
      {previewUrl && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground text-center">
            <Move className="w-4 h-4 inline mr-1" />
            Drag to position, use slider to zoom
          </p>
          
          {/* Circular Preview Container */}
          <div className="flex justify-center">
            <div
              ref={containerRef}
              className="relative w-64 h-64 rounded-full overflow-hidden border-4 border-primary cursor-move bg-background"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              style={{
                boxShadow: '0 0 30px hsl(var(--primary) / 0.5), 0 0 60px hsl(var(--primary) / 0.3)',
              }}
            >
              {/* Image container with transforms */}
              <div 
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
                }}
              >
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-full object-cover select-none pointer-events-none"
                  draggable={false}
                />
              </div>
              
              {/* Animated border overlay */}
              <div 
                className="absolute inset-0 rounded-full pointer-events-none z-10"
                style={{
                  background: 'linear-gradient(45deg, hsl(var(--primary)), hsl(var(--secondary)), hsl(var(--accent)), hsl(var(--primary)))',
                  backgroundSize: '400% 400%',
                  animation: 'gradient-shift 3s ease infinite',
                  mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                  maskComposite: 'exclude',
                  WebkitMaskComposite: 'xor',
                  padding: '4px',
                }}
              />
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="flex items-center gap-4 max-w-xs mx-auto">
            <ZoomOut className="w-4 h-4 text-muted-foreground" />
            <Slider
              value={[scale]}
              onValueChange={([val]) => setScale(val)}
              min={0.5}
              max={3}
              step={0.1}
              className="flex-1"
            />
            <ZoomIn className="w-4 h-4 text-muted-foreground" />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            <Button variant="outline" onClick={handleCancel} disabled={uploading} className="gap-2">
              <X className="w-4 h-4" /> Cancel
            </Button>
            <Button onClick={handleConfirm} disabled={uploading} className="gap-2">
              {uploading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" /> Save Photo
                </>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

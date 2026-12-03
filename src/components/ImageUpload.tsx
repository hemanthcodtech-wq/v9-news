import React, { useState, useRef } from 'react';
import { Image as ImageIcon, Upload, X, Loader2 } from 'lucide-react';
import { uploadApi } from '../api';

interface ImageUploadProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  className?: string;
  aspectRatio?: 'video' | 'square' | 'any';
}

const ImageUpload: React.FC<ImageUploadProps> = ({ value, onChange, label, className, aspectRatio = 'video' }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [localPreview, setLocalPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Crop & Adjust States
  const [adjustingImageSrc, setAdjustingImageSrc] = useState<string | null>(null);
  const [mode, setMode] = useState<'blur' | 'crop'>('blur');
  const [zoom, setZoom] = useState<number>(1);
  const [panX, setPanX] = useState<number>(0);
  const [panY, setPanY] = useState<number>(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    if (aspectRatio === 'video') {
      setSelectedFile(file);
      const previewUrl = URL.createObjectURL(file);
      setAdjustingImageSrc(previewUrl);
      setZoom(1);
      setPanX(0);
      setPanY(0);
      setMode('blur');
      return;
    }

    // Direct normal upload for non-16:9 images
    const previewUrl = URL.createObjectURL(file);
    setLocalPreview(previewUrl);
    
    setIsUploading(true);
    setError(null);
    try {
      const res = await uploadApi.upload(file);
      const url = res.data.url || res.data.absoluteUrl;
      onChange(url);
      setLocalPreview(null);
    } catch (err: any) {
      console.error('Upload failed:', err);
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleApplyCrop = () => {
    if (!selectedFile || !adjustingImageSrc) return;

    setIsUploading(true);
    setError(null);
    setAdjustingImageSrc(null);

    const img = new Image();
    img.src = adjustingImageSrc;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        setIsUploading(false);
        setError('Canvas not supported');
        return;
      }

      // Standardize high resolution 16:9 banner
      canvas.width = 1280;
      canvas.height = 720;

      if (mode === 'blur') {
        // 1. Fill off-white clean background
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 2. Draw heavily blurred background image for beautiful off-white side glow
        ctx.save();
        ctx.filter = 'blur(40px) opacity(0.4)';
        ctx.drawImage(img, -20, -20, canvas.width + 40, canvas.height + 40);
        ctx.restore();

        // 3. Wash overlay
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 4. Center-fit the central image
        const imgRatio = img.width / img.height;
        const canvasRatio = canvas.width / canvas.height;
        let drawW, drawH;
        if (imgRatio > canvasRatio) {
          drawW = canvas.width;
          drawH = canvas.width / imgRatio;
        } else {
          drawH = canvas.height;
          drawW = canvas.height * imgRatio;
        }
        const dx = (canvas.width - drawW) / 2;
        const dy = (canvas.height - drawH) / 2;

        // 5. Draw premium shadow under the centered image
        ctx.shadowColor = 'rgba(0,0,0,0.15)';
        ctx.shadowBlur = 30;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 10;

        ctx.drawImage(img, dx, dy, drawW, drawH);
      } else {
        // Manual Crop
        const imgRatio = img.width / img.height;
        const canvasRatio = 16 / 9;
        let w, h;
        if (imgRatio > canvasRatio) {
          h = img.height;
          w = img.height * canvasRatio;
        } else {
          w = img.width;
          h = img.width / canvasRatio;
        }

        const cropW = w / zoom;
        const cropH = h / zoom;

        const maxOffsetX = (img.width - cropW) / 2;
        const maxOffsetY = (img.height - cropH) / 2;

        const offsetX = maxOffsetX * (panX / 100);
        const offsetY = maxOffsetY * (panY / 100);

        const sx = (img.width - cropW) / 2 + offsetX;
        const sy = (img.height - cropH) / 2 - offsetY;

        ctx.shadowColor = 'transparent';
        ctx.shadowBlur = 0;

        ctx.drawImage(img, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
      }

      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsUploading(false);
          setError('Failed to crop image');
          return;
        }

        const croppedFile = new File([blob], selectedFile.name || 'image.jpg', { type: 'image/jpeg' });
        
        try {
          const res = await uploadApi.upload(croppedFile);
          const url = res.data.url || res.data.absoluteUrl;
          onChange(url);
          setLocalPreview(null);
        } catch (err: any) {
          console.error('Upload failed:', err);
          setError(err.response?.data?.error || 'Upload failed. Please try again.');
        } finally {
          setIsUploading(false);
          setSelectedFile(null);
        }
      }, 'image/jpeg', 0.9);
    };
    img.onerror = () => {
      setIsUploading(false);
      setError('Failed to load image for cropping');
      setSelectedFile(null);
    };
  };

  const handleRemove = () => {
    onChange('');
    setLocalPreview(null);
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const displayImage = localPreview || value;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && <label className="text-xs font-black text-slate-400 uppercase tracking-widest ml-2">{label}</label>}
      
      <div 
        onClick={() => !isUploading && fileInputRef.current?.click()}
        className={`
          relative group cursor-pointer border-2 border-dashed rounded-[2rem] overflow-hidden transition-all
          ${displayImage ? 'border-transparent shadow-xl' : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-star-red/30'}
          ${aspectRatio === 'video' ? 'aspect-video' : aspectRatio === 'square' ? 'aspect-square' : 'min-h-[200px]'}
        `}
      >
        {displayImage ? (
          <>
            <img 
              src={displayImage.startsWith('http') || displayImage.startsWith('blob:') ? displayImage : displayImage}
              alt="Upload preview" 
              className={`w-full h-full object-cover ${isUploading ? 'opacity-50 grayscale' : ''}`} 
            />
            {isUploading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 backdrop-blur-[2px]">
                <Loader2 size={40} className="text-white animate-spin" />
                <p className="font-black text-white mt-2 drop-shadow-md">Uploading...</p>
              </div>
            )}
            <div className="absolute top-4 right-4 flex gap-2">
              <button 
                type="button"
                disabled={isUploading}
                onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
                className="p-2 bg-white/90 text-slate-900 rounded-xl hover:bg-star-red hover:text-white transition-all shadow-lg backdrop-blur-sm disabled:opacity-50"
                title="Change Image"
              >
                <Upload size={18} />
              </button>
              <button 
                type="button"
                disabled={isUploading}
                onClick={(e) => { e.stopPropagation(); handleRemove(); }}
                className="p-2 bg-white/90 text-slate-900 rounded-xl hover:bg-red-500 hover:text-white transition-all shadow-lg backdrop-blur-sm disabled:opacity-50"
                title="Remove Image"
              >
                <X size={18} />
              </button>
            </div>
          </>
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-lg text-slate-300 group-hover:text-star-red transition-colors">
              <ImageIcon size={32} />
            </div>
            <div>
              <p className="font-black text-slate-900">Click to upload image</p>
              <p className="text-xs text-slate-400 font-bold mt-1">High resolution (JPG, PNG) recommended</p>
            </div>
          </div>
        )}

        <input 
          type="file" 
          ref={fileInputRef} 
          onChange={handleFileChange} 
          className="hidden" 
          accept="image/*" 
        />
      </div>
      
      {error && <p className="text-xs text-red-500 font-bold ml-2">{error}</p>}

      {/* Adjust & Crop Modal */}
      {adjustingImageSrc && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] p-8 shadow-2xl max-w-xl w-full border border-slate-100 space-y-6">
            <div>
              <h3 className="text-2xl font-black text-slate-900">Adjust & Crop Image</h3>
              <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-1">Configure layout for 16:9 aspect ratio</p>
            </div>

            {/* Mode Switch Tabs */}
            <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
              <button
                type="button"
                onClick={() => setMode('blur')}
                className={`flex-1 py-3 text-sm font-black rounded-xl transition-all ${mode === 'blur' ? 'bg-white text-star-red shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Fit & Blur (Sides)
              </button>
              <button
                type="button"
                onClick={() => setMode('crop')}
                className={`flex-1 py-3 text-sm font-black rounded-xl transition-all ${mode === 'crop' ? 'bg-white text-star-red shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}
              >
                Manual Crop & Pan
              </button>
            </div>

            {/* Live Preview Container */}
            {mode === 'blur' ? (
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-50 border flex items-center justify-center shadow-inner">
                <img src={adjustingImageSrc} className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-105" />
                <div className="absolute inset-0 bg-white/40 backdrop-blur-[1px]" />
                <img src={adjustingImageSrc} className="relative max-h-full max-w-full object-contain shadow-2xl z-10 rounded-lg" />
              </div>
            ) : (
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-50 border">
                <img 
                  src={adjustingImageSrc} 
                  className="w-full h-full object-cover origin-center transition-transform" 
                  style={{
                    transform: `scale(${zoom}) translate(${panX}%, ${panY}%)`
                  }}
                />
              </div>
            )}

            {/* Adjust Sliders (Only for Manual Crop Mode) */}
            {mode === 'crop' && (
              <div className="space-y-4 bg-slate-50 p-6 rounded-2xl border border-slate-100">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs font-black text-slate-500">
                    <span>ZOOM</span>
                    <span>{zoom.toFixed(2)}x</span>
                  </div>
                  <input 
                    type="range" 
                    min="1" 
                    max="3" 
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-star-red"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-black text-slate-500">
                      <span>HORIZONTAL PAN</span>
                      <span>{panX}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="-100" 
                      max="100" 
                      value={panX}
                      onChange={(e) => setPanX(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-star-red"
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-black text-slate-500">
                      <span>VERTICAL PAN</span>
                      <span>{panY}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="-100" 
                      max="100" 
                      value={panY}
                      onChange={(e) => setPanY(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-star-red"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAdjustingImageSrc(null);
                  setSelectedFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }}
                className="px-6 py-3 border border-slate-200 text-slate-500 rounded-xl font-black hover:bg-slate-50 active:scale-95 transition-all text-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplyCrop}
                className="bg-star-red text-white px-8 py-3 rounded-xl font-black shadow-lg shadow-star-red/20 hover:bg-red-600 active:scale-95 transition-all text-sm flex items-center gap-2"
              >
                Apply & Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageUpload;

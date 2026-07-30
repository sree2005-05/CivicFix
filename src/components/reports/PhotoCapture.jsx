import React, { useRef, useState } from 'react';
import { Camera, Upload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '../ui/Button';

export const PhotoCapture = ({ onCapture, initialImage = null }) => {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(initialImage);
  const [isDragOver, setIsDragOver] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    // Generate object URL for instant preview
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    onCapture(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleTriggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setPreview(null);
    onCapture(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full">
      {/* File Inputs */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
        id="camera-capture-input"
      />
      
      {/* Visual Upload Area */}
      {preview ? (
        <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-900 group aspect-[4/3] w-full">
          <img
            src={preview}
            alt="Issue preview"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={Camera}
              onClick={handleTriggerFilePicker}
            >
              Retake
            </Button>
            <Button
              variant="danger"
              size="sm"
              icon={X}
              onClick={handleClear}
            >
              Remove
            </Button>
          </div>
          <button
            onClick={handleClear}
            type="button"
            className="absolute top-3 right-3 p-2 bg-slate-950/70 hover:bg-slate-900 rounded-full text-slate-400 hover:text-slate-100 border border-white/10 transition-colors shadow-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={handleTriggerFilePicker}
          className={`relative flex flex-col items-center justify-center p-8 rounded-2xl border-2 border-dashed aspect-[4/3] w-full cursor-pointer transition-all duration-300 ${
            isDragOver
              ? 'border-emerald-500 bg-emerald-500/5 scale-[0.99]'
              : 'border-slate-800 hover:border-emerald-500/40 bg-slate-900/50 hover:bg-slate-900/80'
          }`}
        >
          <div className="flex flex-col items-center text-center gap-4">
            <div className="p-4 rounded-full bg-slate-800/80 text-emerald-400 shadow-md">
              <Camera className="w-8 h-8" />
            </div>
            
            <div className="flex flex-col gap-1.5 px-4">
              <span className="text-sm font-semibold text-slate-200">
                Capture or upload photo
              </span>
              <span className="text-xs text-slate-500">
                Drag & drop or tap to open camera / browser file picker
              </span>
            </div>

            <div className="flex gap-2 mt-2">
              <Button
                variant="outline"
                size="sm"
                icon={Camera}
                type="button"
                className="pointer-events-none"
              >
                Take Photo
              </Button>
              <Button
                variant="outline"
                size="sm"
                icon={Upload}
                type="button"
                className="pointer-events-none"
              >
                Upload File
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

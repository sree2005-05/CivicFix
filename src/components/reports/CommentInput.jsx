import React, { useState, useRef } from 'react';
import { Camera, Send, X, ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '../ui/Button';

export const CommentInput = ({ reportId, onSubmit }) => {
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef(null);

  const handleTextChange = (e) => {
    setText(e.target.value);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() || submitting) return;

    setSubmitting(true);
    try {
      await onSubmit(text, imageFile);
      setText('');
      removeImage();
    } catch (err) {
      console.error('Comment submission error:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-3.5 backdrop-blur-sm">
      {/* Text input area */}
      <div className="flex gap-3 items-start">
        <textarea
          rows={2}
          value={text}
          onChange={handleTextChange}
          placeholder="Add details, updates, or confirm this issue..."
          disabled={submitting}
          className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 border-0 focus:ring-0 resize-none outline-none py-1 min-h-[50px]"
        />
      </div>

      {/* Image Preview attachment */}
      {imagePreview && (
        <div className="relative inline-block w-24 h-24 rounded-xl overflow-hidden border border-slate-800 bg-slate-900 group">
          <img src={imagePreview} alt="attachment preview" className="w-full h-full object-cover" />
          <button
            type="button"
            onClick={removeImage}
            className="absolute top-1 right-1 p-1 bg-slate-950/80 hover:bg-slate-900 text-slate-400 hover:text-slate-100 rounded-full border border-white/5 transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Footer / Controls */}
      <div className="flex items-center justify-between border-t border-slate-850 pt-2.5">
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          accept="image/*"
          className="hidden"
        />
        
        <button
          type="button"
          onClick={triggerFilePicker}
          disabled={submitting}
          className="p-2 rounded-xl bg-slate-800/40 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 transition-all flex items-center gap-1.5 text-xs font-medium"
        >
          <Camera className="w-3.5 h-3.5 text-emerald-400" />
          <span>Add Photo</span>
        </button>

        <button
          type="submit"
          disabled={!text.trim() || submitting}
          className="px-4 py-2 rounded-xl text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:from-emerald-450 hover:to-teal-550 transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-md shadow-emerald-950/20"
        >
          {submitting ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Sending...</span>
            </>
          ) : (
            <>
              <Send className="w-3.5 h-3.5" />
              <span>Comment</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

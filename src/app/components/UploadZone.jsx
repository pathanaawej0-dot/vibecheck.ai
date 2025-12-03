'use client';
import { useCallback } from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';

export default function UploadZone({ onFileSelect, isUploading }) {
  const handleDrop = useCallback((e) => {
    e.preventDefault();
    if (isUploading) return;
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    }
  }, [onFileSelect, isUploading]);

  const handleChange = useCallback((e) => {
    if (isUploading) return;
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      onFileSelect(file);
    }
  }, [onFileSelect, isUploading]);

  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="relative group cursor-pointer border-2 border-dashed border-[#00FF88] rounded-xl p-8 transition-all hover:bg-[#00FF88]/10 hover:shadow-[0_0_20px_#00FF88]"
    >
      <input
        type="file"
        onChange={handleChange}
        accept="image/*"
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
        disabled={isUploading}
      />

      <div className="flex flex-col items-center justify-center gap-4 text-center">
        <div className="p-4 rounded-full bg-[#00FF88]/10 group-hover:scale-110 transition-transform">
          {isUploading ? (
            <div className="animate-spin text-[#00FF88]">
               <Upload size={32} />
            </div>
          ) : (
            <ImageIcon size={32} className="text-[#00FF88]" />
          )}
        </div>
        <div>
          <h3 className="text-xl font-bold text-[#00FF88] font-orbitron mb-2">
            DROP YOUR VIBE
          </h3>
          <p className="text-gray-400 text-sm">
            Drag & drop or click to upload
          </p>
        </div>
      </div>
    </div>
  );
}

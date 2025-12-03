'use client';
import { useState, useEffect } from 'react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../lib/firebase'; // Client SDK
import UploadZone from './components/UploadZone';
import Loader from './components/Loader';
import RoastCard from './components/RoastCard';
import Link from 'next/link';
import { Flame } from 'lucide-react';

export default function Home() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanData, setScanData] = useState(null);

  // Convert file to Base64 for Gemini
  const toBase64 = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result.split(',')[1]); // remove data:image/...;base64,
    reader.onerror = error => reject(error);
  });

  const handleProcess = async (selectedFile) => {
    setLoading(true);
    setFile(selectedFile);
    try {
      // 1. Upload to Firebase Storage
      const imgRef = ref(storage, `images/${Date.now()}_${selectedFile.name}`);
      await uploadBytes(imgRef, selectedFile);
      const imageUrl = await getDownloadURL(imgRef);

      // 2. Get Base64
      const imageBase64 = await toBase64(selectedFile);

      // 3. Analyze API Call
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl, imageBase64 })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setScanData(data);

    } catch (error) {
      console.error("Process error:", error);
      alert("Something went wrong! Check console.");
    } finally {
      setLoading(false);
    }
  };

  const handleUnlock = () => {
    // Refresh local state to show unlocked advice
    setScanData(prev => ({ ...prev, isPaid: true }));
  };

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto flex flex-col items-center gap-8">
      {/* Header */}
      <header className="w-full flex justify-between items-center py-4 border-b border-[#00FF88]/20">
        <div className="flex items-center gap-2">
           <Flame className="text-[#FF00FF]" size={32} />
           <h1 className="text-3xl font-orbitron font-bold bg-gradient-to-r from-[#00FF88] to-[#FF00FF] bg-clip-text text-transparent">
             VibeCheck.ai
           </h1>
        </div>
        <Link href="/top" className="text-[#00FF88] hover:text-[#FF00FF] font-bold font-orbitron transition-colors">
          TOP ROASTS
        </Link>
      </header>

      {/* Main Content */}
      <div className="w-full flex-1 flex flex-col items-center justify-center">
        {!file && !loading && !scanData && (
          <div className="w-full max-w-xl animate-in fade-in zoom-in duration-500">
             <div className="text-center mb-8 space-y-2">
               <h2 className="text-4xl md:text-5xl font-bold text-white">
                 HOW BAD IS YOUR <span className="text-[#00FF88]">VIBE?</span>
               </h2>
               <p className="text-gray-400">AI-powered roast & styling advice. Brutally honest.</p>
             </div>
             <UploadZone onFileSelect={handleProcess} isUploading={false} />
          </div>
        )}

        {loading && <Loader />}

        {scanData && !loading && (
          <div className="w-full animate-in slide-in-from-bottom duration-500">
             <RoastCard scan={scanData} onPaid={handleUnlock} />
             <div className="mt-8 text-center">
               <button
                 onClick={() => { setFile(null); setScanData(null); }}
                 className="text-gray-500 hover:text-white underline"
               >
                 Analyze Another
               </button>
             </div>
          </div>
        )}
      </div>
    </main>
  );
}

'use client';
import { useRef } from 'react';
import html2canvas from 'html2canvas';
import { Share2, Download } from 'lucide-react';
import PaymentBtn from './PaymentBtn';

export default function RoastCard({ scan, onPaid }) {
  const cardRef = useRef(null);

  const handleShare = async () => {
    if (!cardRef.current) return;
    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#000000',
        scale: 2,
      });
      const link = document.createElement('a');
      link.download = `vibe-check-${scan.id}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } catch (err) {
      console.error('Share failed', err);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      <div
        ref={cardRef}
        className="glass-card rounded-2xl overflow-hidden p-6 relative neon-border bg-black"
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-[#00FF88] font-orbitron text-xl">VIBE CHECK</h2>
            <span className="text-[#FF00FF] text-xs font-bold">AI ANALYZED</span>
        </div>

        {/* Image */}
        <div className="aspect-square relative rounded-xl overflow-hidden border border-[#00FF88]/30 mb-6 group">
          <img
            src={scan.imageUrl}
            alt="Roast Target"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
        </div>

        {/* Roast */}
        <div className="mb-6">
          <h3 className="text-[#FF00FF] font-bold mb-2 uppercase tracking-wider text-sm">The Roast</h3>
          <p className="text-white text-lg font-medium leading-relaxed italic">
            "{scan.roastText}"
          </p>
        </div>

        {/* Advice (Blurred if not paid) */}
        <div className="relative">
          <h3 className="text-[#00FF88] font-bold mb-2 uppercase tracking-wider text-sm">Advice</h3>
          <div className={`space-y-2 ${!scan.isPaid ? 'blur-md select-none' : ''}`}>
             {scan.adviceText.split('\n').map((line, i) => (
               <p key={i} className="text-gray-300 text-sm flex gap-2">
                 <span className="text-[#00FF88]">❯</span> {line}
               </p>
             ))}
          </div>

          {/* Unlock Overlay */}
          {!scan.isPaid && (
            <div className="absolute inset-0 flex items-center justify-center z-10">
               <div className="bg-black/80 backdrop-blur-sm p-4 rounded-xl border border-[#FF00FF] text-center w-full">
                 <p className="text-[#FF00FF] font-bold mb-3">UNLOCK FULL ADVICE</p>
                 <PaymentBtn scanId={scan.id} onSuccess={onPaid} />
               </div>
            </div>
          )}
        </div>

        {/* Footer (Watermark for share) */}
        <div className="mt-6 pt-4 border-t border-white/10 flex justify-between items-center text-xs text-gray-500">
            <span>vibecheck.ai</span>
            <span>{new Date(scan.createdAt?.seconds * 1000 || Date.now()).toLocaleDateString()}</span>
        </div>
      </div>

      {/* Actions */}
      {scan.isPaid && (
        <div className="flex gap-4 justify-center">
            <button
                onClick={handleShare}
                className="flex items-center gap-2 px-6 py-3 bg-[#00FF88] text-black font-bold rounded-full hover:bg-[#00FF88]/90 transition-colors"
            >
                <Share2 size={18} /> Share Result
            </button>
        </div>
      )}
    </div>
  );
}

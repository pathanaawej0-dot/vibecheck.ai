import { adminDb } from '../../../lib/firebaseAdmin';
import Link from 'next/link';
import { Flame } from 'lucide-react';

// Using server component for initial fetch
export default async function TopPage() {
  let roasts = [];
  try {
    const snapshot = await adminDb.collection('scans')
      .where('isPaid', '==', true) // Only show paid/unlocked roasts? Or all? User said "Public roasts gallery". Usually best ones are unlocked.
      .orderBy('createdAt', 'desc')
      .limit(20)
      .get();

    roasts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Failed to fetch top roasts:", error);
  }

  return (
    <main className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
      <header className="w-full flex justify-between items-center py-4 mb-8 border-b border-[#00FF88]/20">
        <Link href="/" className="flex items-center gap-2">
           <Flame className="text-[#FF00FF]" size={32} />
           <h1 className="text-2xl font-orbitron font-bold bg-gradient-to-r from-[#00FF88] to-[#FF00FF] bg-clip-text text-transparent">
             VibeCheck.ai
           </h1>
        </Link>
        <h2 className="text-[#00FF88] font-orbitron text-xl">HALL OF FLAME</h2>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {roasts.map(scan => (
          <div key={scan.id} className="glass-card rounded-xl overflow-hidden group hover:neon-border transition-all">
             <div className="aspect-square relative overflow-hidden">
               <img src={scan.imageUrl} alt="Roast" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
               <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black via-black/70 to-transparent">
                 <p className="text-white italic text-sm line-clamp-3">"{scan.roastText}"</p>
               </div>
             </div>
             <div className="p-4">
               <div className="text-xs text-[#00FF88] mb-2 uppercase font-bold">Advice</div>
               <ul className="text-gray-400 text-xs space-y-1">
                 {scan.adviceText.split('\n').slice(0, 2).map((line, i) => (
                    <li key={i}>• {line}</li>
                 ))}
                 {scan.adviceText.split('\n').length > 2 && <li>...</li>}
               </ul>
             </div>
          </div>
        ))}

        {roasts.length === 0 && (
          <div className="col-span-full text-center py-20 text-gray-500">
            No public roasts yet. Be the first!
          </div>
        )}
      </div>
    </main>
  );
}

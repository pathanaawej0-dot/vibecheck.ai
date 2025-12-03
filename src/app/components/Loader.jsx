export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 border-4 border-[#00FF88]/30 rounded-full animate-ping"></div>
        <div className="absolute inset-2 border-4 border-t-[#00FF88] border-r-[#FF00FF] border-b-[#00FF88] border-l-[#FF00FF] rounded-full animate-spin"></div>
      </div>
      <p className="text-[#00FF88] font-orbitron animate-pulse">ANALYZING VIBES...</p>
    </div>
  );
}

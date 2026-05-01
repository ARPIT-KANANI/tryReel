"use client";

import { useState, useEffect, useRef } from "react";
import ReelCard from "@/components/ReelCard";
import { MOCK_REELS } from "@/utils/mockData";
import { ChevronDown, Sparkles } from "lucide-react";

export default function Home() {
  const [reels, setReels] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef(null);

  // Fetch reels from our API (which proxies Meta Graph API)
  useEffect(() => {
    const fetchReels = async () => {
      setIsLoading(true);
      try {
        const response = await fetch('/api/reels');
        const result = await response.json();
        
        if (result.data && result.data.length > 0) {
          setReels(result.data);
        } else {
          // If no data or error, use MOCK_REELS as fallback
          console.warn("Using mock data fallback:", result.error);
          setReels(MOCK_REELS);
        }
      } catch (error) {
        console.error("Fetch error:", error);
        setReels(MOCK_REELS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReels();
  }, []);

  // Handle scroll to track active video
  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current || reels.length === 0) return;
      const index = Math.round(
        containerRef.current.scrollTop / containerRef.current.clientHeight
      );
      if (index !== activeIndex) {
        setActiveIndex(index);
        
        // Infinite scroll simulation: if we reach near the end, add more
        if (index >= reels.length - 2) {
          loadMoreReels();
        }
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
    }
    return () => container?.removeEventListener("scroll", handleScroll);
  }, [activeIndex, reels]);

  const loadMoreReels = () => {
    // In a real app, this would fetch from an API
    // We shuffle the expanded pool and append it
    const moreReels = [...MOCK_REELS]
      .sort(() => Math.random() - 0.5)
      .map(r => ({ 
        ...r, 
        id: `${r.id}-${Math.random().toString(36).substr(2, 9)}`,
        likes: (Math.floor(Math.random() * 900) + 100) + "K" // Randomize likes for variety
      }));
    
    setReels(prev => [...prev, ...moreReels]);
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
  };

  return (
    <main className="relative h-screen w-full bg-black">
      {/* Top Header Overlay */}
      <div className="absolute top-0 left-0 right-0 z-50 p-6 flex justify-between items-center pointer-events-none">
        <div className="flex items-center gap-2 pointer-events-auto">
          <Sparkles className="text-brand fill-brand" size={24} />
          <h1 className="text-xl font-black tracking-tighter text-white uppercase italic">
            ReelFlow
          </h1>
        </div>
        
        <div className="flex gap-4 pointer-events-auto">
          <button className="text-sm font-bold text-white/60 hover:text-white transition-colors">Following</button>
          <button className="text-sm font-bold text-white border-b-2 border-white pb-1">For You</button>
        </div>

        <div className="w-10 h-10 pointer-events-auto" />
      </div>

      {/* Infinite Scroll Container */}
      <div 
        ref={containerRef}
        className="reel-container"
      >
        {isLoading ? (
          <div className="h-screen w-full flex items-center justify-center bg-black">
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 border-4 border-brand border-t-transparent rounded-full animate-spin" />
              <p className="text-white/50 text-sm font-medium animate-pulse">Fetching Reels...</p>
            </div>
          </div>
        ) : (
          reels.map((reel, index) => (
            <ReelCard 
              key={reel.id}
              reel={reel}
              isActive={index === activeIndex}
              isMuted={isMuted}
              onToggleMute={toggleMute}
            />
          ))
        )}
      </div>

      {/* Scroll Down Indicator (First load only) */}
      {activeIndex === 0 && (
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center animate-bounce text-white/50 pointer-events-none">
          <span className="text-xs font-bold mb-1 uppercase tracking-widest">Swipe Up</span>
          <ChevronDown size={24} />
        </div>
      )}

      {/* Side Brand Info (Desktop Only) */}
      <div className="hidden lg:flex absolute left-8 bottom-8 flex-col gap-2 max-w-xs">
        <p className="text-white/40 text-xs leading-relaxed">
          ReelFlow is a decentralized viewing platform. No login required. 
          Swipe for infinite entertainment.
        </p>
        <div className="flex gap-4 text-[10px] text-white/20 uppercase font-bold tracking-widest">
          <a href="#" className="hover:text-white">Privacy</a>
          <a href="#" className="hover:text-white">Terms</a>
          <a href="#" className="hover:text-white">API</a>
        </div>
      </div>
    </main>
  );
}

"use client";

import { useState, useRef, useEffect } from "react";
import { Heart, MessageCircle, Share2, Music, Volume2, VolumeX, Play, Pause } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default function ReelCard({ reel, isActive, isMuted, onToggleMute }) {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [showHeartAnim, setShowHeartAnim] = useState(false);

  useEffect(() => {
    const playVideo = async () => {
      if (!videoRef.current) return;
      
      try {
        if (isActive) {
          const playPromise = videoRef.current.play();
          if (playPromise !== undefined) {
            await playPromise;
            setIsPlaying(true);
          }
        } else {
          videoRef.current.pause();
          setIsPlaying(false);
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.log("Autoplay failed:", err);
        }
        setIsPlaying(false);
      }
    };

    playVideo();
  }, [isActive]);

  const togglePlay = async () => {
    if (!videoRef.current) return;

    try {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          await playPromise;
          setIsPlaying(true);
        }
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Manual playback failed:", error);
      }
      setIsPlaying(false);
    }
  };

  const handleDoubleClick = () => {
    setIsLiked(true);
    setShowHeartAnim(true);
    setTimeout(() => setShowHeartAnim(false), 1000);
  };

  const shareReel = () => {
    if (navigator.share) {
      navigator.share({
        title: "Check out this reel on ReelFlow",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
    }
  };

  return (
    <div className="reel-section bg-black flex items-center justify-center">
      <div 
        className="relative w-full h-full max-w-[500px] aspect-[9/16] bg-neutral-900 overflow-hidden shadow-2xl sm:rounded-xl"
        onDoubleClick={handleDoubleClick}
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          src={reel.videoUrl}
          loop
          muted={isMuted}
          playsInline
          preload="auto"
          crossOrigin="anonymous"
          className="w-full h-full object-cover cursor-pointer"
          onClick={() => {
            if (isMuted) {
              onToggleMute();
            } else {
              togglePlay();
            }
          }}
        />

        {/* Tap to Unmute Overlay */}
        {isMuted && isActive && (
          <button 
            onClick={onToggleMute}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 bg-black/60 px-6 py-3 rounded-full backdrop-blur-md border border-white/20 flex items-center gap-3 animate-pulse"
          >
            <VolumeX size={24} className="text-white" />
            <span className="text-white font-bold text-sm uppercase tracking-wider">Tap to Unmute</span>
          </button>
        )}

        {/* Muted Indicator Overlay (Small icon) */}
        {isMuted && isActive && (
          <div className="absolute top-20 right-4 z-40 bg-black/40 p-2 rounded-full backdrop-blur-sm pointer-events-none">
            <VolumeX size={20} className="text-white/70" />
          </div>
        )}

        {/* Play/Pause Overlay Indicator */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="bg-black/40 p-4 rounded-full backdrop-blur-sm">
              <Play size={48} className="text-white fill-white" />
            </div>
          </div>
        )}

        {/* Double Click Heart Animation */}
        {showHeartAnim && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <Heart size={100} className="text-red-500 fill-red-500 animate-ping opacity-75" />
          </div>
        )}

        {/* Right Side Controls */}
        <div className="absolute right-4 bottom-32 flex flex-col items-center gap-6 z-20">
          <div className="flex flex-col items-center gap-1 group">
            <button 
              onClick={() => setIsLiked(!isLiked)}
              className="p-3 rounded-full bg-black/20 backdrop-blur-md hover:bg-black/40 transition-all active:scale-90"
            >
              <Heart 
                size={28} 
                className={cn(
                  "transition-colors",
                  isLiked ? "text-red-500 fill-red-500" : "text-white"
                )} 
              />
            </button>
            <span className="text-xs font-semibold text-white drop-shadow-md">{reel.likes}</span>
          </div>

          <div className="flex flex-col items-center gap-1 group">
            <button className="p-3 rounded-full bg-black/20 backdrop-blur-md hover:bg-black/40 transition-all active:scale-90">
              <MessageCircle size={28} className="text-white" />
            </button>
            <span className="text-xs font-semibold text-white drop-shadow-md">{reel.comments}</span>
          </div>

          <div className="flex flex-col items-center gap-1 group">
            <button 
              onClick={shareReel}
              className="p-3 rounded-full bg-black/20 backdrop-blur-md hover:bg-black/40 transition-all active:scale-90"
            >
              <Share2 size={28} className="text-white" />
            </button>
            <span className="text-xs font-semibold text-white drop-shadow-md">Share</span>
          </div>

          <button 
            onClick={onToggleMute}
            className="p-3 rounded-full bg-black/20 backdrop-blur-md hover:bg-black/40 transition-all active:scale-90"
          >
            {isMuted ? <VolumeX size={28} className="text-white" /> : <Volume2 size={28} className="text-white" />}
          </button>
        </div>

        {/* Bottom Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-4 pb-8 bg-gradient-to-t from-black/80 to-transparent z-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-yellow-500 p-[2px]">
              <div className="w-full h-full rounded-full bg-neutral-800 border-2 border-black" />
            </div>
            <span className="font-bold text-white text-base drop-shadow-md">{reel.username}</span>
            <button className="px-4 py-1.5 rounded-full border border-white text-white text-xs font-bold hover:bg-white/10 transition-colors">
              Follow
            </button>
          </div>
          
          <p className="text-white text-sm line-clamp-2 mb-4 drop-shadow-md">
            {reel.caption}
          </p>

          <div className="flex items-center gap-2 overflow-hidden">
            <Music size={14} className="text-white animate-spin-slow" />
            <div className="whitespace-nowrap overflow-hidden">
              <p className="text-white text-xs animate-marquee">
                Original Audio - {reel.username}
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
          {isActive && (
            <div 
              className="h-full bg-white transition-all duration-100 ease-linear" 
              style={{ width: '0%', animation: 'progress 15s linear infinite' }} 
            />
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes marquee {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee 10s linear infinite;
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes progress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>
    </div>
  );
}

"use client";

import { useState, useRef } from "react";
import { Play } from "lucide-react";

export function VideoSection() {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handlePlayClick = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  return (
    <section className="relative w-full h-175 overflow-hidden">
      {/* Video with Thumbnail Poster */}
      <video
        ref={videoRef}
        className="absolute inset-0 w-full h-full object-cover"
        loop
        playsInline
        preload="metadata"
        poster="/images/thumbnail/thumbnail.png"
      >
        <source src="/videos/lovemy-fashion-video.mp4" type="video/mp4" />
      </video>

      {/* Play Button Overlay */}
      <div 
        className="absolute inset-0 flex items-center justify-center cursor-pointer"
        onClick={handlePlayClick}
      >
        {!isPlaying && (
          <button
            className="w-[75px] h-[75px] bg-background/90 hover:bg-background rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-110"
            aria-label="Play video"
          >
            <Play className="w-8 h-8 text-black fill-black ml-1" />
          </button>
        )}
      </div>
    </section>
  );
}


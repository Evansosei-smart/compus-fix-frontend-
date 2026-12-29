import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Download, Pause, Play } from 'lucide-react';
import adPosterImg from '../../assets/images/ad_scene1_problem_1797897758853.jpg';

const AD_VIDEO_MP4 = '/videos/campusfix-ad-9x16.mp4';
const AD_VIDEO_WEBM = '/videos/campusfix-ad-9x16.webm';

/**
 * Displays the recorded 30-second 9:16 vertical CampusFix commercial inside its
 * native vertical frame. Serves H.264 MP4 first for universal iOS, WhatsApp,
 * Instagram Reels, and TikTok compatibility, with WebM fallback.
 * Uses preload="none" so it does not consume mobile data until played.
 */
export function VerticalAdShowcase() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  const handleTogglePlayback = () => {
    const video = videoRef.current;
    if (!video) return;

    if (!hasPlayed) {
      setHasPlayed(true);
    }

    if (video.paused) {
      void video.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false)
      );
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  return (
    <div className="mt-14 border-t border-slate-200 pt-12">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Native 9:16 vertical reel card (never cropped or stretched) */}
        <div className="flex justify-center lg:col-span-5">
          <div className="relative aspect-[9/16] w-full max-w-[290px] overflow-hidden rounded-[26px] border border-slate-900/15 bg-[#0b1f3f] shadow-[0_24px_55px_-24px_rgba(12,35,64,0.38)]">
            <video
              ref={videoRef}
              poster={adPosterImg}
              preload="none"
              playsInline
              controls={hasPlayed}
              aria-label="CampusFix 30-second vertical commercial"
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="h-full w-full object-cover"
            >
              <source src={AD_VIDEO_MP4} type="video/mp4" />
              <source src={AD_VIDEO_WEBM} type="video/webm" />
            </video>

            {!hasPlayed && (
              <div className="absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-[#07152b]/90 via-[#07152b]/25 to-[#07152b]/45 p-5 text-white">
                <div className="flex items-center justify-between text-[11px] font-semibold tracking-[0.12em] text-blue-100/90">
                  <span>CampusFix reel</span>
                  <span className="tabular-nums">0:30</span>
                </div>

                <div className="flex flex-1 items-center justify-center">
                  <button
                    type="button"
                    onClick={handleTogglePlayback}
                    aria-label="Play 30-second CampusFix commercial"
                    className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-white text-[#0c2340] shadow-[0_14px_34px_-10px_rgba(0,0,0,0.6)] transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
                  >
                    <Play className="h-6 w-6 translate-x-[1.5px] fill-current" aria-hidden="true" />
                  </button>
                </div>

                <div>
                  <p className="text-[19px] font-bold leading-tight tracking-[-0.02em] text-white">
                    Campus problems shouldn&apos;t go unnoticed.
                  </p>
                  <p className="mt-1.5 text-[12px] text-blue-100/85">
                    Tap to play with sound · 2.0 MB MP4
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Clean editorial context & direct actions */}
        <div className="lg:col-span-7">
          <p className="text-[12px] font-semibold tracking-[0.06em] text-[#1d5cf6]">
            30-second commercial
          </p>
          <h3 className="mt-2.5 text-balance text-[26px] font-bold leading-[1.2] tracking-[-0.02em] text-slate-900 sm:text-[32px]">
            Share CampusFix in thirty seconds.
          </h3>
          <p className="mt-3 max-w-[54ch] text-[15px] leading-relaxed text-slate-600">
            Watch the 30-second commercial introducing CampusFix across campus—from noticing a
            classroom issue to tracking the repair until it is resolved.
          </p>

          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-slate-500">
            <span>9:16 vertical</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">0:30</span>
            <span aria-hidden="true">·</span>
            <span>Voiceover &amp; music</span>
            <span aria-hidden="true">·</span>
            <span>MP4 for iOS &amp; social</span>
            <span aria-hidden="true">·</span>
            <span>2.0 MB</span>
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleTogglePlayback}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-[#1d5cf6] px-5 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#1749cc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d5cf6]"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Pause ad</span>
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>{hasPlayed ? 'Resume ad' : 'Play 30s ad'}</span>
                </>
              )}
            </button>

            <Link
              to="/ad"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 text-[14px] font-medium text-slate-800 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50"
            >
              <span>Open storyboard player</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <a
              href={AD_VIDEO_MP4}
              download="campusfix-ad-9x16.mp4"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[14px] font-medium text-[#113569] transition-colors hover:bg-slate-100"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Download MP4</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

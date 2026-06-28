import React, { useState, useRef, useEffect } from 'react';
import * as htmlToImage from 'html-to-image';
import { 
  Download, 
  Upload, 
  Heart, 
  MessageCircle, 
  Bookmark, 
  BadgeCheck
} from 'lucide-react';

// Default book SVG as data URI to avoid CORS canvas-tainting issues
const DEFAULT_PFP = `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100">
    <circle cx="50" cy="50" r="48" fill="%23FFFFFF" stroke="%23E4E4E7" stroke-width="2"/>
    <g transform="translate(25, 25) scale(0.5)" stroke="%230F172A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
      <path d="M6 6h10"/>
      <path d="M6 10h10"/>
      <path d="M6 14h10"/>
    </g>
  </svg>
`)}`;

export default function App() {
  // Simple editable states
  const [authorName, setAuthorName] = useState('Bookcore');
  const [timestamp, setTimestamp] = useState('1W AGO');
  const [title, setTitle] = useState('A Guide to Inner Discipline and Clear Thinking');
  const [likes, setLikes] = useState('1');
  const [comments, setComments] = useState('0');
  const [views, setViews] = useState('7');
  const [pfpUrl, setPfpUrl] = useState(DEFAULT_PFP);
  const [isOfficial, setIsOfficial] = useState(true);
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  // UI state
  const [isExporting, setIsExporting] = useState(false);
  const [scale, setScale] = useState(1);

  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Responsive scaling to fit the card beautifully inside any layout/iframe
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const parentWidth = containerRef.current.clientWidth || 800;
        const targetWidth = parentWidth - 24;
        const newScale = Math.min(targetWidth / 800, 1);
        setScale(newScale);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    const observer = new ResizeObserver(() => handleResize());
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, []);

  // Calculate dynamic font size based on text content length
  const getDynamicFontSize = (text: string) => {
    const len = text.length;
    if (len > 100) return 'text-[2.2rem] leading-[1.12]';
    if (len > 70) return 'text-[2.8rem] leading-[1.1]';
    if (len > 40) return 'text-[3.3rem] leading-[1.08]';
    return 'text-[3.8rem] leading-[1.06]';
  };

  // Auto calculate word count
  const getWordCount = () => {
    const words = title.trim().split(/\s+/).filter(Boolean).length;
    return `${words} words`;
  };

  // Handle local profile image upload
  const handlePfpUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setPfpUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Export to Premium high-res PNG (2400x1800 px)
  const handleExport = async () => {
    // Commit any active inline text changes first
    if (document.activeElement && 'blur' in document.activeElement) {
      (document.activeElement as HTMLElement).blur();
    }

    const targetEl = document.getElementById('postcard-canvas-export-target');
    if (!targetEl) return;

    setIsExporting(true);
    try {
      // Short delay to let the blur's state update cycle propagate completely
      await new Promise(resolve => setTimeout(resolve, 150));
      const dataUrl = await htmlToImage.toPng(targetEl, {
        quality: 1.0,
        pixelRatio: 3, // 3x pixel ratio for premium, high-res crispness (2400x1800 px)
        cacheBust: true,
      });

      const link = document.createElement('a');
      link.download = `postcard-${authorName.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-black text-[#e5e7eb] font-sans antialiased select-none p-4">
      
      {/* HIDDEN FILE INPUT FOR PFP */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handlePfpUpload} 
        accept="image/*" 
        className="hidden" 
      />

      {/* SELECT TO CHANGE STATIC TEXT */}
      <div className="mb-6 flex flex-col items-center">
        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-600">
          select to change
        </span>
      </div>

      {/* RESPONSIVE STAGE WRAPPER */}
      <div 
        ref={containerRef}
        className="w-full max-w-[816px] relative flex items-center justify-center"
        style={{ height: `${600 * scale}px` }}
      >
        {/* THE CORE POSTCARD CARD */}
        <div
          id="postcard-canvas-target"
          className="absolute bg-[#0D0D0D] rounded-[40px] p-12 border border-[#ffffff08] flex flex-col justify-between overflow-hidden"
          style={{
            width: '800px',
            height: '600px',
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            boxShadow: '0 25px 60px -20px rgba(0,0,0,0.9)',
          }}
        >
          {/* Header Row */}
          <div className="flex items-center w-full">
            <div className="flex items-center gap-4">
              {/* Editable Profile Picture */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group relative w-12 h-12 rounded-full overflow-hidden bg-zinc-900 flex items-center justify-center border border-zinc-800 shrink-0 cursor-pointer hover:border-zinc-500 transition-colors"
                title="Click to upload profile photo"
              >
                <img 
                  src={pfpUrl} 
                  alt="pfp" 
                  className="w-full h-full object-cover transition-opacity group-hover:opacity-40 grayscale"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Upload size={14} className="text-white" />
                </div>
              </div>

              {/* Author, Tags, Verified, and Timestamp */}
              <div className="flex items-center gap-2.5">
                <span 
                  contentEditable 
                  suppressContentEditableWarning
                  onBlur={(e) => setAuthorName(e.currentTarget.innerText || 'Bookcore')}
                  className="text-[16px] font-black tracking-widest text-gray-500 hover:text-white px-2 py-0.5 rounded hover:bg-zinc-900/80 transition-all focus:bg-zinc-850 focus:text-white focus:outline-none cursor-text select-text"
                  title="Click to edit author name"
                >
                  {authorName}
                </span>

                {/* Verified badge - click to toggle state! */}
                <button 
                  onClick={() => setIsOfficial(!isOfficial)}
                  className={`transition-all duration-150 p-0.5 rounded hover:bg-zinc-900 ${isOfficial ? 'text-blue-400' : 'text-zinc-800'}`}
                  title="Toggle official badge"
                >
                  <BadgeCheck size={18} />
                </button>

                {/* Timestamp placed immediately beside author name & verified badge */}
                <span 
                  contentEditable 
                  suppressContentEditableWarning
                  onBlur={(e) => setTimestamp(e.currentTarget.innerText.toUpperCase() || '1W AGO')}
                  className="text-[15px] font-black uppercase tracking-widest text-gray-700 hover:text-gray-400 px-2 py-0.5 rounded hover:bg-zinc-900/80 transition-all focus:bg-zinc-850 focus:outline-none cursor-text select-text ml-2"
                  title="Click to edit timestamp"
                >
                  {timestamp}
                </span>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex items-center min-h-[220px] w-full gap-8">
            <div className="flex-1 min-w-0">
              <h2
                contentEditable 
                suppressContentEditableWarning
                onBlur={(e) => setTitle(e.currentTarget.innerText || 'A Guide to Inner Discipline and Clear Thinking')}
                className={`font-black text-white leading-[1.1] tracking-tighter bg-transparent hover:bg-zinc-900/50 p-2 rounded transition-all focus:bg-zinc-850 focus:outline-none cursor-text select-text break-words ${getDynamicFontSize(title)}`}
                title="Click to edit title"
              >
                {title}
              </h2>
            </div>
          </div>

          {/* Footer Section */}
          <div className="w-full">
            <div className="pt-5 border-t border-white/5 flex items-center justify-between w-full">
              <div className="flex items-center gap-10">
                {/* Likes counter */}
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsLiked(!isLiked)}
                    className="focus:outline-none cursor-pointer hover:scale-105 active:scale-95 transition-transform"
                    title="Like"
                  >
                    <Heart 
                      size={26} 
                      className={isLiked ? 'text-rose-500' : 'text-gray-500'} 
                      fill={isLiked ? 'currentColor' : 'none'} 
                    />
                  </button>
                  <span 
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => setLikes(e.currentTarget.innerText || '1')}
                    className="text-[18px] font-black text-gray-600 hover:text-gray-400 hover:bg-zinc-900 px-1.5 py-0.5 rounded focus:outline-none focus:bg-zinc-850 cursor-text select-text"
                    title="Click to edit likes"
                  >
                    {likes}
                  </span>
                </div>

                {/* Comments counter */}
                <div className="flex items-center gap-2">
                  <MessageCircle size={26} className="text-gray-500" />
                  <span 
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => setComments(e.currentTarget.innerText || '0')}
                    className="text-[18px] font-black text-gray-600 hover:text-gray-400 hover:bg-zinc-900 px-1.5 py-0.5 rounded focus:outline-none focus:bg-zinc-850 cursor-text select-text"
                    title="Click to edit comments"
                  >
                    {comments}
                  </span>
                </div>

                {/* Bookmark */}
                <button 
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className="focus:outline-none cursor-pointer hover:scale-105 active:scale-95 transition-transform text-gray-500"
                  title="Bookmark"
                >
                  <Bookmark 
                    size={26} 
                    className={isBookmarked ? 'text-white' : 'text-gray-500'} 
                    fill={isBookmarked ? 'currentColor' : 'none'} 
                  />
                </button>
              </div>

              {/* Views */}
              <div className="flex items-center gap-1.5">
                <span 
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => setViews(e.currentTarget.innerText || '7')}
                  className="text-[18px] font-black text-gray-700 hover:text-gray-400 hover:bg-zinc-900 px-1.5 py-0.5 rounded focus:outline-none focus:bg-zinc-850 cursor-text select-text"
                  title="Click to edit views"
                >
                  {views}
                </span>
                <span className="text-[14px] font-black uppercase tracking-widest text-gray-800">
                  views
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* TWITTER (X) STYLE DOWNLOAD BUTTON */}
      <div className="mt-12 w-full max-w-[260px]">
        <button
          onClick={handleExport}
          disabled={isExporting}
          className={`w-full py-3.5 px-6 rounded-full font-black text-sm transition-all duration-200 flex items-center justify-center gap-2 border shadow-lg ${
            isExporting 
              ? 'bg-zinc-900 text-zinc-500 border-zinc-850 cursor-not-allowed' 
              : 'bg-white hover:bg-[#e6e6e6] text-black border-transparent active:scale-[0.98] cursor-pointer'
          }`}
        >
          {isExporting ? 'Downloading...' : 'Download'}
        </button>
      </div>

      {/* PERFECT 1:1 OFF-SCREEN EXPORT TARGET (PREVENTS CROPPING/FRAGMENTATION ARTIFACTS REGARDLESS OF IFRAME/PREVIEW SCALING) */}
      <div 
        style={{
          position: 'absolute',
          top: '-9999px',
          left: '-9999px',
          width: '800px',
          height: '600px',
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <div
          id="postcard-canvas-export-target"
          className="bg-[#0D0D0D] p-12 border border-[#ffffff08] flex flex-col justify-between"
          style={{
            width: '800px',
            height: '600px',
            borderRadius: '40px',
          }}
        >
          {/* Header Row */}
          <div className="flex items-center w-full">
            <div className="flex items-center gap-4">
              {/* Profile Picture */}
              <div className="w-12 h-12 rounded-full overflow-hidden bg-zinc-900 flex items-center justify-center border border-zinc-800 shrink-0">
                <img 
                  src={pfpUrl} 
                  alt="pfp" 
                  className="w-full h-full object-cover grayscale"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Author, Tags, Verified, and Timestamp */}
              <div className="flex items-center gap-2.5">
                <span className="text-[16px] font-black tracking-widest text-gray-500">
                  {authorName}
                </span>

                {isOfficial && (
                  <BadgeCheck size={18} className="text-blue-400 shrink-0" />
                )}

                {/* Timestamp */}
                <span className="text-[15px] font-black uppercase tracking-widest text-gray-700 ml-2">
                  {timestamp}
                </span>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="flex items-center min-h-[220px] w-full gap-8">
            <div className="flex-1 min-w-0">
              <h2 className={`font-black text-white leading-[1.1] tracking-tighter break-words ${getDynamicFontSize(title)}`}>
                {title}
              </h2>
            </div>
          </div>

          {/* Footer Section */}
          <div className="w-full">
            <div className="pt-5 border-t border-white/5 flex items-center justify-between w-full">
              <div className="flex items-center gap-10">
                {/* Likes counter */}
                <div className="flex items-center gap-2">
                  <Heart 
                    size={26} 
                    className={isLiked ? 'text-rose-500' : 'text-gray-500'} 
                    fill={isLiked ? 'currentColor' : 'none'} 
                  />
                  <span className="text-[18px] font-black text-gray-600">
                    {likes}
                  </span>
                </div>

                {/* Comments counter */}
                <div className="flex items-center gap-2">
                  <MessageCircle size={26} className="text-gray-500" />
                  <span className="text-[18px] font-black text-gray-600">
                    {comments}
                  </span>
                </div>

                {/* Bookmark */}
                <Bookmark 
                  size={26} 
                  className={isBookmarked ? 'text-white' : 'text-gray-500'} 
                  fill={isBookmarked ? 'currentColor' : 'none'} 
                />
              </div>

              {/* Views */}
              <div className="flex items-center gap-1.5">
                <span className="text-[18px] font-black text-gray-700">
                  {views}
                </span>
                <span className="text-[14px] font-black uppercase tracking-widest text-gray-800">
                  views
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}

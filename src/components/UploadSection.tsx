import React, { useState, useRef } from "react";
import { Upload, Camera, ToggleLeft, User, RefreshCw, AlertCircle, Trash2, Check } from "lucide-react";

interface UploadSectionProps {
  onImageSelected: (base64Str: string) => void;
  onProceedWithDemo: () => void;
  gender: 'male' | 'female' | 'unisex';
  onGenderChange: (g: 'male' | 'female' | 'unisex') => void;
  stylePreferences: string[];
  onStylePreferencesChange: (styles: string[]) => void;
}

const AVAILABLE_STYLES = [
  "Minimalist Luxury",
  "Modern Streetwear",
  "Tailored Formal",
  "Bold Retro Vibing",
  "Athletic Aesthetics",
  "Bohemian Resort",
  "Chic Parisian"
];

export default function UploadSection({
  onImageSelected,
  onProceedWithDemo,
  gender,
  onGenderChange,
  stylePreferences,
  onStylePreferencesChange
}: UploadSectionProps) {
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // Camera captures state
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // File drag-and-drop handlers
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a valid image file (JPG, PNG, or WEBP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target?.result as string;
      setImagePreview(base64);
      onImageSelected(base64);
    };
    reader.readAsDataURL(file);
  };

  // Camera logic
  const startCamera = async () => {
    setCameraError(null);
    setCameraActive(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError(
        "Could not verify camera permission, or camera is busy. Please try standard file upload!"
      );
      setCameraActive(false);
    }
  };

  const captureSnapshot = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement("canvas");
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg");
        setImagePreview(dataUrl);
        onImageSelected(dataUrl);
        stopCamera();
      }
    } catch (err) {
      console.error("Canvas capture failed", err);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  };

  const clearImage = () => {
    setImagePreview(null);
    onImageSelected("");
    stopCamera();
  };

  const toggleStylePref = (styleName: string) => {
    if (stylePreferences.includes(styleName)) {
      onStylePreferencesChange(stylePreferences.filter((s) => s !== styleName));
    } else {
      onStylePreferencesChange([...stylePreferences, styleName]);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 text-slate-100 font-sans relative">
      <div className="text-center mb-10">
        <span className="text-gold-accent font-display text-xs tracking-[0.25em] uppercase font-semibold mb-2 block">Step 1: Style Parameters</span>
        <h2 className="text-3xl font-display font-bold text-white tracking-tight">Set Your Profile Definition</h2>
        <p className="text-sm text-slate-400 mt-2 max-w-lg mx-auto font-light">
          Upload a high-fidelity head or full-body photograph. Our design atelier uses this image to analyze colors and try on clothes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Side: Parameters Configuration */}
        <div id="panel-preferences" className="md:col-span-5 space-y-6 bg-slate-900/60 border border-slate-800 p-6 rounded-2xl backdrop-blur-md">
          {/* Gender Preference */}
          <div>
            <label className="block text-xs font-display tracking-widest text-slate-400 font-semibold mb-3 uppercase">
              Fashion Category Gender
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["male", "female", "unisex"] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  id={`btn-gender-${g}`}
                  onClick={() => onGenderChange(g)}
                  className={`py-3 rounded-xl font-display font-medium text-xs tracking-wider uppercase border transition-all duration-300 ${
                    gender === g
                      ? "bg-gold-dark/20 border-gold-accent text-gold-accent shadow-[0_0_15px_rgba(223,186,115,0.15)]"
                      : "bg-slate-950 border-slate-800 hover:border-slate-700 text-slate-400"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          {/* Style Preferences */}
          <div>
            <label className="block text-xs font-display tracking-widest text-slate-400 font-semibold mb-3 uppercase">
              Style Directions (Select Multiple)
            </label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_STYLES.map((pref) => {
                const active = stylePreferences.includes(pref);
                return (
                  <button
                    key={pref}
                    type="button"
                    onClick={() => toggleStylePref(pref)}
                    className={`px-3 py-2 rounded-lg text-xs font-light transition-all duration-300 flex items-center gap-1.5 border ${
                      active
                        ? "bg-slate-850 border-gold-accent text-white"
                        : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-705"
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 text-gold-accent" />}
                    {pref}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/60">
            <button
              onClick={onProceedWithDemo}
              id="btn-upload-demo-fallback"
              className="w-full py-3.5 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-850 text-xs font-display tracking-widest text-gold-accent hover:text-white transition-all duration-300 text-center uppercase"
            >
              Skip &amp; Load Demo Catalog
            </button>
          </div>
        </div>

        {/* Right Side: Photo Upload Area */}
        <div id="panel-uploader" className="md:col-span-7">
          {cameraError && (
            <div className="mb-4 p-4 rounded-xl bg-red-950/40 border border-red-900/50 text-red-200 text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 text-red-400 flex-shrink-0" />
              <span>{cameraError}</span>
            </div>
          )}

          {/* Camera Viewport */}
          {cameraActive ? (
            <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-gold-accent/40 aspect-video flex flex-col justify-between shadow-2xl">
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover opacity-90 scale-x-[-1]"
                playsInline
                muted
              />
              {/* Overlay styling lines */}
              <div className="absolute inset-0 border-[3px] border-dashed border-white/10 m-6 pointer-events-none rounded-lg flex items-center justify-center">
                <span className="text-[10px] text-white/30 font-mono tracking-widest uppercase">Position Face Inside Target</span>
              </div>

              <div className="p-4 z-10 w-full flex justify-between items-end bg-gradient-to-t from-black/80 to-transparent pt-12 mt-auto">
                <button
                  type="button"
                  onClick={stopCamera}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-xs font-display text-slate-300 border border-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={captureSnapshot}
                  className="p-4 rounded-full bg-gold-accent hover:bg-gold-light text-slate-950 relative -top-3 transform scale-110 active:scale-95 transition-all shadow-[0_0_20px_rgba(223,186,115,0.4)]"
                >
                  <Camera className="w-6 h-6 text-slate-950" />
                </button>
                <div className="w-[80px]" /> {/* Spacer balance */}
              </div>
            </div>
          ) : imagePreview ? (
            /* Upload Preview */
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 border border-slate-800 p-4 shadow-xl">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-slate-950">
                <img
                  src={imagePreview}
                  alt="Style Analysis Preview"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="mt-4 flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={clearImage}
                  className="px-4 py-2.5 rounded-lg bg-slate-955 hover:bg-slate-800 border border-slate-800 hover:border-red-900 text-slate-400 hover:text-red-300 font-display text-xs tracking-wider uppercase transition-all flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Discard
                </button>
                <button
                  type="button"
                  onClick={startCamera}
                  className="px-4 py-2.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-gold-accent font-display text-xs tracking-wider uppercase transition-all flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retake Photo
                </button>
              </div>
            </div>
          ) : (
            /* Standard Drag Drop Zone */
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`relative rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[320px] bg-slate-900/30 ${
                dragActive
                  ? "border-gold-accent bg-gold-dark/5"
                  : "border-slate-800 hover:border-slate-700 bg-slate-950/20"
              }`}
            >
              <div className="relative p-5 bg-slate-950 w-fit rounded-2xl border border-slate-800 shadow-md mb-4 group transition-all duration-300">
                <Upload className="w-8 h-8 text-gold-accent group-hover:scale-105 transition-transform" />
              </div>

              <p className="font-display font-medium text-sm text-white">
                Drag &amp; Drop your photo here
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-sm">
                Supported formats: JPG, PNG, WEBP (under 15MB)
              </p>

              <div className="mt-6 flex flex-wrap gap-3 justify-center">
                <label className="px-5 py-2.5 rounded-lg bg-gold-dark/15 hover:bg-gold-dark/25 border border-gold-dark text-gold-accent hover:text-white font-display font-semibold text-xs tracking-wider uppercase cursor-pointer transition-all">
                  Browse Files
                  <input
                    type="file"
                    className="hidden"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileInputChange}
                  />
                </label>

                <button
                  type="button"
                  onClick={startCamera}
                  className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-200 font-display font-semibold text-xs tracking-wider uppercase transition-all flex items-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-gold-accent" />
                  Use Live Camera
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

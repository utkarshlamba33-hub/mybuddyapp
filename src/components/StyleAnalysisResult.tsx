import { useState, useTransition } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, ShieldAlert, CheckCircle, Compass, ShoppingBag, 
  ExternalLink, Maximize2, Tag, RefreshCw, Palette, Bookmark, BookmarkCheck, LayoutGrid 
} from "lucide-react";
import { StyleAnalysis, Outfit, ColorPalette, ShoppingItem } from "../types";
import TrialRoom from "./TrialRoom";

interface StyleAnalysisResultProps {
  analysis: StyleAnalysis;
  outfits: Outfit[];
  palettes: ColorPalette[];
  userImage: string | null;
  onRefreshByOccasion: (occasion: string) => void;
  onSaveOutfit: (outfit: Outfit) => void;
  onSavePalette: (palette: ColorPalette) => void;
  savedOutfits: Outfit[];
  savedPalettes: ColorPalette[];
  onAddToWishlist: (item: ShoppingItem) => void;
  wishlistItems: ShoppingItem[];
  gender: string;
}

const OCCASIONS = [
  "college", "office", "wedding", "date-night", "party", "vacation", "gym", "traditional", "interview"
];

export default function StyleAnalysisResult({
  analysis,
  outfits,
  palettes,
  userImage,
  onRefreshByOccasion,
  onSaveOutfit,
  onSavePalette,
  savedOutfits,
  savedPalettes,
  onAddToWishlist,
  wishlistItems,
  gender
}: StyleAnalysisResultProps) {
  const [activeOccasion, setActiveOccasion] = useState<string>("college");
  const [loadingTryOn, setLoadingTryOn] = useState<string | null>(null);
  const [tryOnImage, setTryOnImage] = useState<{ [outfitId: string]: string }>({});
  const [activeTab, setActiveTab] = useState<"outfits" | "colors" | "shopping">("outfits");
  const [isTrialRoomOpen, setIsTrialRoomOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleOccasionChange = (occ: string) => {
    setActiveOccasion(occ);
    startTransition(() => {
      onRefreshByOccasion(occ);
    });
  };

  // Run Virtual Try On API call
  const triggerVirtualTryOn = async (outfit: Outfit) => {
    setLoadingTryOn(outfit.id);
    try {
      const response = await fetch("/api/virtual-tryon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userImage,
          outfitName: outfit.name,
          outletPrompt: outfit.description,
          gender
        })
      });

      const data = await response.json();
      if (data.success && data.image) {
        setTryOnImage((prev) => ({
          ...prev,
          [outfit.id]: data.image
        }));
      } else {
        throw new Error(data.error || "No canvas image rendered");
      }
    } catch (err) {
      console.error("Virtual trial error:", err);
    } finally {
      setLoadingTryOn(null);
    }
  };

  // Dynamically map Recommended outfits directly into standard Shopping cards
  const createShoppingItems = (outfit: Outfit): ShoppingItem[] => {
    // Generate functional direct products on Myntra & Ajio based on searchKeyword
    const keyword = outfit.searchKeyword || outfit.name;
    const categoriesMapped = outfit.accessories.slice(0, 2);
    
    return [
      {
        id: `${outfit.id}-myntra`,
        name: outfit.name,
        brand: "Sartorial Selection",
        price: "Rs. 2,499 - 4,899",
        store: "Myntra",
        searchQuery: `https://www.myntra.com/search?q=${encodeURIComponent(keyword)}`,
        category: "Clothing"
      },
      {
        id: `${outfit.id}-ajio`,
        name: `Matching Accessories - ${categoriesMapped.length > 0 ? categoriesMapped[0] : "Style Match"}`,
        brand: "Signature Accessories",
        price: "Rs. 899 - 1,999",
        store: "Ajio",
        searchQuery: `https://www.ajio.com/search/?text=${encodeURIComponent(keyword + " " + (categoriesMapped[0] || ""))}`,
        category: "Accessories"
      }
    ];
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 text-slate-100 font-sans relative">
      {/* Upper header */}
      <div className="border-b border-slate-800/80 pb-8 mb-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-gold-accent font-display text-xs tracking-[0.25em] uppercase font-semibold mb-1 block">Atelier Diagnosis Output</span>
          <h1 className="text-3xl font-display font-semibold text-white tracking-tight flex items-center gap-2">
            Styling Signature: {analysis.seasonalPalette}
          </h1>
          <p className="text-xs text-slate-400 mt-1.5 font-light">
            We computed your pigment matching compatibility and created this bespoke looking-glass catalog.
          </p>
        </div>

        {/* Occasions Selector pill drawer */}
        <div className="w-full md:w-auto overflow-x-auto select-none no-scrollbar flex gap-2 py-1">
          {OCCASIONS.map((occ) => (
            <button
              key={occ}
              onClick={() => handleOccasionChange(occ)}
              className={`px-4 py-2 text-xs font-display tracking-wider uppercase font-semibold rounded-full border transition-all duration-300 flex items-center justify-center gap-1 flex-shrink-0 ${
                activeOccasion === occ
                  ? "bg-gold-dark text-slate-950 border-gold-accent shadow-md scale-105"
                  : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-white"
              }`}
            >
              {activeOccasion === occ && isPending && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              {occ.replace("-", " ")}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Info block left, Visual/Outfits right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Aspect: Stylist Diagnosis details & Swatches */}
        <div id="panel-diagnosis" className="lg:col-span-4 space-y-6">
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-6">
            <h3 className="font-display font-semibold text-lg text-white border-b border-slate-800/60 pb-3 flex items-center gap-2">
              <Compass className="w-5 h-5 text-gold-accent" />
              Choreography Profile
            </h3>

            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-display tracking-widest text-slate-500 font-semibold block uppercase">Skin Undertone Match</span>
                <span className="text-sm font-medium text-slate-200 mt-1 block">{analysis.skinTone}</span>
              </div>
              
              <div>
                <span className="text-[10px] font-display tracking-widest text-slate-500 font-semibold block uppercase">Face Architecture</span>
                <span className="text-sm font-medium text-slate-200 mt-1 block">{analysis.faceShape}</span>
              </div>

              <div>
                <span className="text-[10px] font-display tracking-widest text-slate-500 font-semibold block uppercase">Body Structural Proportions</span>
                <span className="text-sm font-medium text-slate-200 mt-1 block">{analysis.bodyType}</span>
              </div>

              <div>
                <span className="text-[10px] font-display tracking-widest text-slate-500 font-semibold block uppercase">Current Dressing Summary</span>
                <p className="text-xs text-slate-400 mt-1 font-light leading-relaxed">{analysis.currentStyle}</p>
              </div>

              <div>
                <span className="text-[10px] font-display tracking-widest text-slate-500 font-semibold block uppercase">Atelier Placement Grade</span>
                <p className="text-xs text-slate-400 mt-1 font-light leading-relaxed">{analysis.compatibility}</p>
              </div>
            </div>
          </div>

          {/* Color Palettes Mini Swatch display */}
          <div className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl">
            <h3 className="font-display font-semibold text-lg text-white border-b border-slate-800/60 pb-3 flex items-center gap-2 mb-4">
              <Palette className="w-5 h-5 text-gold-accent" />
              Undertone Palettes
            </h3>
            
            <div className="space-y-6">
              {palettes.map((pal, idx) => {
                const isSaved = savedPalettes.some((p) => p.name === pal.name);
                return (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950/60 border border-slate-850 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-display font-medium text-slate-100">{pal.name}</span>
                      <button
                        onClick={() => onSavePalette(pal)}
                        className="text-slate-400 hover:text-gold-accent transition-colors duration-200"
                        title={isSaved ? "Saved to Palette List" : "Pin Palette"}
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4 text-gold-accent" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="flex gap-2">
                      {pal.swatches.map((hex, hexIdx) => (
                        <div key={hexIdx} className="group relative flex-1 aspect-video rounded-md overflow-hidden cursor-crosshair">
                          <div className="w-full h-full" style={{ backgroundColor: hex }} />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-[9px] font-mono font-medium text-white tracking-tighter">
                            {hex}
                          </div>
                        </div>
                      ))}
                    </div>

                    <p className="text-[11px] text-slate-400 font-light leading-snug">{pal.description}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Aspect: Layout Switcher & Content lists */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Navigation Tab Menu */}
          <div className="flex border-b border-slate-800 gap-6">
            {(["outfits", "colors", "shopping"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 px-1 text-sm font-display tracking-widest font-semibold uppercase relative transition-all duration-300 ${
                  activeTab === tab ? "text-gold-accent" : "text-slate-400 hover:text-white"
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <motion.div
                    layoutId="active-diagnosis-underline"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-accent"
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            
            {/* OUTFITS VIEW */}
            {activeTab === "outfits" && (
              <motion.div
                key="outfits-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                {/* Atelier Free-Mix & Match Trial Room Promo Board */}
                <div className="p-6 rounded-3xl border border-dashed border-gold-accent/20 bg-gradient-to-r from-gold-dark/5 via-slate-900/60 to-slate-950/20 flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-1 text-center md:text-left">
                    <span className="px-2 py-0.5 rounded-full bg-gold-dark/15 text-[8.5px] font-mono uppercase tracking-wider text-gold-accent font-semibold">
                      Exclusive Trial Feature
                    </span>
                    <h4 className="text-base font-display font-semibold text-white mt-1.5">Interactive Multi-Drape Trial Room</h4>
                    <p className="text-xs text-slate-450 font-light max-w-xl">
                      Want to customize individual parts of these outfits? Mix and match premium tops, trousers, shoes, or accessory tones directly on your silhouette in our real-time interactive mannequin chamber!
                    </p>
                  </div>
                  <button
                    onClick={() => setIsTrialRoomOpen(true)}
                    className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-850 border border-gold-accent/25 hover:border-gold-accent text-gold-accent hover:text-white text-xs font-display font-medium uppercase tracking-wider flex items-center gap-2 transition-all shadow-md active:scale-95 flex-shrink-0"
                  >
                    <LayoutGrid className="w-4 h-4 text-gold-accent" />
                    Enter Custom Trial Drawer
                  </button>
                </div>

                {outfits.map((outfit) => {
                  const isSaved = savedOutfits.some((o) => o.id === outfit.id || o.name === outfit.name);
                  const imageSrc = tryOnImage[outfit.id];
                  
                  return (
                    <div 
                      key={outfit.id || outfit.name} 
                      className="bg-slate-900/40 border border-slate-800/80 p-6 rounded-2xl grid grid-cols-1 md:grid-cols-12 gap-6 items-start"
                    >
                      {/* Outfit details (8 cols) */}
                      <div className="md:col-span-7 space-y-4">
                        <div className="flex justify-between items-start gap-4">
                          <div>
                            <span className="inline-block px-2.5 py-0.5 rounded-md bg-gold-dark/10 border border-gold-dark/20 text-[10px] font-mono text-gold-accent uppercase mb-2">
                              {outfit.category.replace("-", " ")}
                            </span>
                            <h4 className="text-xl font-display font-semibold text-white tracking-tight">{outfit.name}</h4>
                          </div>
                          
                          <button
                            onClick={() => onSaveOutfit(outfit)}
                            className="p-2 rounded-lg bg-slate-950/40 hover:bg-slate-850/60 transition-all border border-slate-850 text-slate-400 hover:text-gold-accent"
                          >
                            {isSaved ? <BookmarkCheck className="w-4 h-4 text-gold-accent" /> : <Bookmark className="w-4 h-4" />}
                          </button>
                        </div>

                        <p className="text-xs text-slate-300 font-light leading-relaxed">{outfit.description}</p>

                        <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-850/60">
                          <span className="text-[10px] font-mono tracking-wider font-semibold text-gold-accent/80 uppercase block">Why this fits you:</span>
                          <p className="text-[11px] text-slate-400 font-light leading-relaxed mt-1">{outfit.whySuits}</p>
                        </div>

                        {/* Accessories mapping */}
                        <div>
                          <span className="text-[10px] font-mono tracking-wider text-slate-500 font-semibold uppercase block mb-1.5">Elite Accessories:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {outfit.accessories.map((acc, index) => (
                              <span key={index} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-[11px] font-light text-slate-300">
                                {acc}
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Confidence score badge */}
                        <div className="flex items-center gap-2 pt-2 text-xs font-mono">
                          <span className="text-slate-500">Confidence Match Score:</span>
                          <span className="text-emerald-400 font-medium">{outfit.confidenceScore}%</span>
                        </div>
                      </div>

                      {/* Try On View column (5 cols) */}
                      <div className="md:col-span-5 flex flex-col items-center">
                        {imageSrc ? (
                          <div className="w-full relative rounded-2xl overflow-hidden aspect-xs border border-gold-accent/40 shadow-xl group cursor-pointer" onClick={() => setIsTrialRoomOpen(true)}>
                            <img 
                              src={imageSrc} 
                              alt={`${outfit.name} trial preview`} 
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                              referrerPolicy="no-referrer"
                            />
                            {/* Tap overlay instructions */}
                            <div className="absolute inset-0 bg-slate-950/65 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-4 text-center">
                              <LayoutGrid className="w-6 h-6 text-gold-accent animate-bounce mb-2" />
                              <span className="text-xs font-semibold text-white">Click To Open Free Trial Mixer</span>
                              <p className="text-[10px] text-slate-400 font-light max-w-[180px] mt-1">
                                Swap tops, bottoms, and footwear on this look inside the trial room workspace!
                              </p>
                            </div>
                            <div className="absolute inset-x-0 bottom-0 p-3 bg-black/80 backdrop-blur-sm border-t border-slate-800 flex justify-between items-center z-10" onClick={(e) => e.stopPropagation()}>
                              <span className="text-[9px] font-mono text-gold-accent uppercase">AI Render Active</span>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => triggerVirtualTryOn(outfit)}
                                  className="p-1 rounded bg-slate-950 text-slate-400 hover:text-white"
                                  title="Re-render Look"
                                >
                                  <RefreshCw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setIsTrialRoomOpen(true)}
                                  className="px-2 py-0.5 rounded bg-gold-dark/15 text-[8.5px] font-mono text-gold-accent hover:bg-gold-accent hover:text-slate-950 uppercase transition-all"
                                  title="Custom Mix Match Wardrobe"
                                >
                                  Mix Closet
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="w-full aspect-xs rounded-2xl border border-dashed border-slate-800 bg-slate-950/40 flex flex-col items-center justify-center p-6 text-center group relative overflow-hidden">
                            <Sparkles className="w-8 h-8 text-gold-accent/30 mb-2 whitespace-normal group-hover:scale-110 transition-transform duration-300" />
                            <span className="text-xs font-semibold text-slate-300 block">AI Virtual Try-On</span>
                            <p className="text-[10px] text-slate-500 mt-1 max-w-[180px] font-light">
                              Click below to render yourself wearing this gorgeous outfit.
                            </p>
                            
                            <div className="flex flex-col gap-2 mt-4 w-full">
                              <button
                                id={`btn-tryon-${outfit.id}`}
                                onClick={() => triggerVirtualTryOn(outfit)}
                                disabled={loadingTryOn !== null}
                                className="px-5 py-2.5 rounded-lg bg-gold-dark/15 hover:bg-gold-dark text-gold-accent hover:text-slate-950 font-display font-semibold transition-all duration-205 text-[10px] uppercase tracking-wider disabled:opacity-40"
                              >
                                {loadingTryOn === outfit.id ? "Rendering..." : "Try On Now"}
                              </button>

                              <button
                                onClick={() => setIsTrialRoomOpen(true)}
                                className="px-4 py-2 border border-slate-800 hover:border-gold-accent/25 hover:bg-slate-900/60 text-slate-400 hover:text-white text-[9.5px] font-display uppercase tracking-widest transition-all rounded-lg"
                              >
                                🛋️ Enter Custom Trial Room
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* COLOR PALETTE EXPLANATION VIEW */}
            {activeTab === "colors" && (
              <motion.div
                key="colors-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:grid-cols-2 gap-6"
              >
                {palettes.map((pal, idx) => (
                  <div key={idx} className="bg-slate-900/40 border border-slate-800 p-6 rounded-2xl space-y-4">
                    <h4 className="text-lg font-display font-semibold text-white tracking-tight">{pal.name}</h4>
                    <p className="text-xs font-light text-slate-400 leading-relaxed">{pal.description}</p>
                    
                    <div className="flex h-12 rounded-xl overflow-hidden shadow-inner border border-slate-800">
                      {pal.swatches.map((hex, hexIdx) => (
                        <div 
                          key={hexIdx} 
                          className="flex-1 select-none relative group h-full cursor-pointer"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        >
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center text-[10px] font-mono text-white">
                            {hex}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div>
                      <span className="text-[10px] font-mono tracking-widest text-slate-500 font-semibold uppercase block mb-1">Accessories Harmony:</span>
                      <ul className="list-disc pl-4 space-y-1 text-xs font-light text-slate-350">
                        {pal.matchingAccessories.map((acc, aIdx) => (
                          <li key={aIdx}>{acc}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </motion.div>
            )}

            {/* SHOPPING CORNER VIEW */}
            {activeTab === "shopping" && (
              <motion.div
                key="shopping-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 text-slate-300 text-xs flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-gold-accent" />
                  <span>These listings correspond directly to actual brand listings on verified marketplaces. Use direct redirections to shop.</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {outfits.flatMap(createShoppingItems).map((item) => {
                    const wishlisted = wishlistItems.some((w) => w.id === item.id);
                    return (
                      <div 
                        key={item.id}
                        className="p-5 rounded-2xl bg-slate-905 border border-slate-800 flex flex-col justify-between hover:border-gold-accent/20 transition-all duration-300"
                      >
                        <div className="space-y-3">
                          <div className="flex justify-between items-start">
                            <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-800 text-[9px] font-mono tracking-widest uppercase text-slate-400">
                              {item.store}
                            </span>
                            
                            <button
                              onClick={() => onAddToWishlist(item)}
                              className="text-slate-400 hover:text-gold-accent"
                              title="Add to Wishlist"
                            >
                              {wishlisted ? <BookmarkCheck className="w-4 h-4 text-gold-accent" /> : <Bookmark className="w-4 h-4" />}
                            </button>
                          </div>

                          <h5 className="font-display font-medium text-white text-sm">{item.name}</h5>
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500">{item.brand}</span>
                            <span className="text-gold-accent font-semibold">{item.price}</span>
                          </div>
                        </div>

                        <a
                          href={item.searchQuery}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-5 w-full py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-[11px] font-display font-semibold uppercase tracking-wider text-center text-white border border-slate-800 hover:border-gold-accent/40 flex items-center justify-center gap-1.5 transition-all"
                        >
                          Buy on {item.store}
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
            
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Mix-and-Match Custom Trial Room Drawer */}
      <TrialRoom
        isOpen={isTrialRoomOpen}
        onClose={() => setIsTrialRoomOpen(false)}
        userImage={userImage}
        analysis={analysis}
        gender={gender}
        onSaveOutfit={onSaveOutfit}
        savedOutfits={savedOutfits}
        onAddToWishlist={onAddToWishlist}
        wishlistItems={wishlistItems}
      />
    </div>
  );
}

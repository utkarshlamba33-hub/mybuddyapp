import { Outfit, ColorPalette, ShoppingItem, TryOnResult } from "../types";
import { 
  Bookmark, BookmarkX, Palette, ShoppingBag, Grid, HardDrive, 
  ExternalLink, Sparkles, HeartCrack, Trash2 
} from "lucide-react";
import { motion } from "motion/react";

interface DashboardProps {
  savedOutfits: Outfit[];
  savedPalettes: ColorPalette[];
  wishlistItems: ShoppingItem[];
  userImage: string | null;
  onRemoveOutfit: (outfit: Outfit) => void;
  onRemovePalette: (palette: ColorPalette) => void;
  onRemoveWishlist: (item: ShoppingItem) => void;
}

export default function Dashboard({
  savedOutfits,
  savedPalettes,
  wishlistItems,
  userImage,
  onRemoveOutfit,
  onRemovePalette,
  onRemoveWishlist
}: DashboardProps) {
  
  const hasHistory = savedOutfits.length > 0 || savedPalettes.length > 0 || wishlistItems.length > 0;

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 text-slate-100 font-sans relative">
      <div className="border-b border-slate-800 pb-6 mb-10">
        <span className="text-gold-accent font-display text-xs tracking-[0.25em] uppercase font-semibold mb-1 block">Your Personal Stash</span>
        <h2 className="text-3xl font-display font-bold text-white tracking-tight flex items-center gap-2">
          Atelier Dashboard Lookbook
        </h2>
        <p className="text-xs text-slate-400 mt-1.5 font-light">
          Inspect, compare, and catalog your pinned outfit recommendations, shopping list presets, and visual drapes.
        </p>
      </div>

      {!hasHistory ? (
        <div id="dashboard-empty-state" className="py-24 rounded-3xl border border-dashed border-slate-800 bg-slate-950/20 text-center max-w-xl mx-auto p-10 flex flex-col items-center">
          <HardDrive className="w-12 h-12 text-slate-800 mb-4" />
          <h4 className="font-display font-medium text-lg text-slate-300">Your Lookbook is Empty</h4>
          <p className="text-xs text-slate-500 mt-2 max-w-xs font-light leading-relaxed">
            Get styled, pin color selections, bookmark fashion drapes, or flag shop links to synchronize this dashboard!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Saved Outfits Block */}
          <div className="lg:col-span-8 space-y-6">
            {savedOutfits.length > 0 && (
              <div>
                <h3 className="font-display font-semibold text-lg text-white mb-4 flex items-center gap-2">
                  <Bookmark className="w-4 h-4 text-gold-accent" />
                  Your Curated Outfits ({savedOutfits.length})
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {savedOutfits.map((outfit) => (
                    <div 
                      key={outfit.id || outfit.name}
                      className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-gold-accent/20 transition-all duration-300 flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-[9px] font-mono tracking-widest text-gold-accent uppercase">
                            {outfit.category}
                          </span>
                          <button
                            onClick={() => onRemoveOutfit(outfit)}
                            className="text-slate-500 hover:text-red-400 p-1 rounded hover:bg-slate-950/60 transition-colors"
                            title="Unpin look"
                          >
                            <BookmarkX className="w-4 h-4" />
                          </button>
                        </div>

                        <h4 className="font-display font-semibold text-white text-base leading-snug">{outfit.name}</h4>
                        <p className="text-xs text-slate-400 font-light line-clamp-3 leading-relaxed">{outfit.description}</p>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-800/60 flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 font-mono">Confidence: <b className="text-emerald-400">{outfit.confidenceScore}%</b></span>
                        <span className="text-gold-accent font-display capitalize tracking-wider font-semibold">{outfit.occasion}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Shop wishlist Block */}
            {wishlistItems.length > 0 && (
              <div className="pt-4">
                <h3 className="font-display font-semibold text-lg text-white mb-4 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-gold-accent" />
                  Bespoke Shopping List ({wishlistItems.length})
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistItems.map((item) => (
                    <div 
                      key={item.id} 
                      className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 flex justify-between items-start gap-4 hover:border-slate-700 transition"
                    >
                      <div className="space-y-1">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-slate-950 text-[8px] font-mono tracking-widest uppercase text-slate-500">
                          {item.store}
                        </span>
                        <h4 className="font-display font-medium text-white text-xs leading-snug">{item.name}</h4>
                        <div className="flex gap-2 items-center text-[10px] font-mono mt-1">
                          <span className="text-slate-500">{item.brand}</span>
                          <span className="text-gold-accent">{item.price}</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 items-end">
                        <button
                          onClick={() => onRemoveWishlist(item)}
                          className="text-slate-500 hover:text-red-400 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={item.searchQuery}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded bg-slate-950 text-gold-accent hover:text-white"
                          title="Execute Direct Online Shop Search"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Saved palettes Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {savedPalettes.length > 0 && (
              <div>
                <h3 className="font-display font-semibold text-lg text-white mb-4 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-gold-accent" />
                  Season Color Chips
                </h3>

                <div className="space-y-4">
                  {savedPalettes.map((pal, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-900/40 border border-slate-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-display font-medium text-white">{pal.name}</span>
                        <button
                          onClick={() => onRemovePalette(pal)}
                          className="text-slate-500 hover:text-red-450 p-1"
                        >
                          <HeartCrack className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex gap-1.5">
                        {pal.swatches.map((hex, hIdx) => (
                          <div 
                            key={hIdx} 
                            className="flex-1 aspect-video rounded" 
                            style={{ backgroundColor: hex }} 
                            title={hex}
                          />
                        ))}
                      </div>
                      
                      <p className="text-[10px] text-slate-500 font-light leading-snug">{pal.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      )}
    </div>
  );
}

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Sparkles, Check, RefreshCw, Shirt, HelpCircle, 
  ChevronRight, Footprints, Bookmark, BookmarkCheck 
} from "lucide-react";
import { StyleAnalysis, Outfit, ShoppingItem } from "../types";

interface TrialRoomProps {
  isOpen: boolean;
  onClose: () => void;
  userImage: string | null;
  analysis: StyleAnalysis;
  gender: string;
  onSaveOutfit: (outfit: Outfit) => void;
  savedOutfits: Outfit[];
  onAddToWishlist: (item: ShoppingItem) => void;
  wishlistItems: ShoppingItem[];
}

export default function TrialRoom({
  isOpen,
  onClose,
  userImage,
  analysis,
  gender,
  onSaveOutfit,
  savedOutfits,
  onAddToWishlist,
  wishlistItems
}: TrialRoomProps) {
  const isFemale = gender === "female";

  // WARDROBE DATA CUSTOMIZED TO USER CLASSIFICATION & COLOR SCHEME
  const uppers = isFemale ? [
    { id: "top-1", name: "Camel Mock Neck Sweater", desc: "A cozy tailored premium fine wool knit sweater in rich earth camel.", tag: "Warm Palette" },
    { id: "top-2", name: "Ivory Fine Silk Blouse", desc: "An elegant, flowy silk buttoned blouse with relaxed sleeves.", tag: "Neutral Elegance" },
    { id: "top-3", name: "Sage Streetwear Crop Hoodie", desc: "Heavyweight drop-shoulder crop fleece hoodie in an earthy sage green.", tag: "Casual Street" },
    { id: "top-4", name: "Organic White Linen Shirt", desc: "Crisp white lightweight organic linen shirt worn slightly relaxed.", tag: "Quiet Luxury" }
  ] : [
    { id: "top-1", name: "Oatmeal Textured Crewneck", desc: "Premium cotton-cashmere crewneck sweater with refined ribbing.", tag: "Warm Palette" },
    { id: "top-2", name: "Ivory Crisp Italian Linen Shirt", desc: "Luxury linen button-down shirt with structured formal collar.", tag: "Neutral Elegance" },
    { id: "top-3", name: "Slate Heavyweight Hoodie", desc: "Drop-shoulder relaxed French-terry fleece hoodie in charcoal slate.", tag: "Casual Street" },
    { id: "top-4", name: "Double-Breasted Navy Wool Blazer", desc: "Bespoke tailored wool blazer with metallic luxury gold button accents.", tag: "Formal Luxury" }
  ];

  const lowers = isFemale ? [
    { id: "bot-1", name: "High-Waisted Charcoal Trousers", desc: "Tailored fine crepe trousers with elegant front pleating.", tag: "Elegant Silhouette" },
    { id: "bot-2", name: "Beige Cotton Relaxed Chinos", desc: "Classic casual tailored cotton chinos in soft cream beige.", tag: "Casual Classic" },
    { id: "bot-3", name: "Wide-Leg Off-White Denim", desc: "High-contrast thick cotton minimal structured denim cords.", tag: "Urban Contemporary" },
    { id: "bot-4", name: "Cropped Navy Cigarette Pants", desc: "Slim-fit tailored trousers in exquisite luxury navy blue.", tag: "Sleek Professional" }
  ] : [
    { id: "bot-1", name: "Charcoal Grey Tech-Knit Trousers", desc: "Slim-fit contemporary technical knit pants with deep slant pockets.", tag: "Elegant Silhouette" },
    { id: "bot-2", name: "Beige Relaxed Cotton Chinos", desc: "Structured tapered cotton chinos in timeless sand beige.", tag: "Casual Classic" },
    { id: "bot-3", name: "Black Combat Utility Cargo Pants", desc: "Ripstop heavy weave multi-pocket tactical utility cargos.", tag: "Urban Contemporary" },
    { id: "bot-4", name: "Dark Navy Tailored Trousers", desc: "Exquisite double-creased premium wool pants in dark indigo.", tag: "Sleek Professional" }
  ];

  const shoes = isFemale ? [
    { id: "shoe-1", name: "Pointed-Toe Beige Suede Heels", desc: "Luxury 3-inch heels in premium Italian beige suede leather.", tag: "Sartorial" },
    { id: "shoe-2", name: "Tan Butter-Soft Leather Slides", desc: "Lightweight and comfortable casual slides with hand-stitched detailing.", tag: "Breezy Resort" },
    { id: "shoe-3", name: "Minimalist Crisp White Sneakers", desc: "Full-grain white leather low-tops with bespoke gold stitching.", tag: "Urban Clean" },
    { id: "shoe-4", name: "Chunky Cream Platform Trainers", desc: "Distressed retro runners featuring chunky off-white architectural soles.", tag: "Aesthetic" }
  ] : [
    { id: "shoe-1", name: "Hand-Finished Dark Brown Monk Straps", desc: "Classic double monk straps in polished full-grain dark mahogany.", tag: "Sartorial" },
    { id: "shoe-2", name: "Milano Tan Leather Loafers", desc: "Breezy slip-on loafers in premium glove-soft tan calfskin.", tag: "Breezy Resort" },
    { id: "shoe-3", name: "Pristine Minimalist White Sneakers", desc: "Full-grain white calfskin court sneakers with elegant stitch contours.", tag: "Urban Clean" },
    { id: "shoe-4", name: "Chunky Cream Court Trainers", desc: "Contemporary aesthetic trainers with sculpted chunky athletic midsoles.", tag: "Sport Luxury" }
  ];

  const accessories = isFemale ? [
    { id: "acc-1", name: "Saffiano Structured Leather Tote", desc: "Chic luxury tote with dual top handles and gold buckle locks.", tag: "Saffiano Trim" },
    { id: "acc-2", name: "Atelier Croco Leather Shoulder Bag", desc: "Elegant embossed crocodile pattern brown leather mini strap bag.", tag: "Statement" },
    { id: "acc-3", name: "Minimalist 18k Gold Layered Neckpiece", desc: "Simple triple-tier polished yellow gold pendant.", tag: "Tonal" }
  ] : [
    { id: "acc-1", name: "Matte Black Chrome Chronograph Watch", desc: "Robust modern sports watch with industrial hardware links.", tag: "Anodized" },
    { id: "acc-2", name: "Gold Accented Vintage Aviator Sunglasses", desc: "Classic pilot-frame specs in thin frame and tinted amber lenses.", tag: "Amber Contrast" },
    { id: "acc-3", name: "Sage Knit Wool Scarf", desc: "Ultra-soft heavyweight ribbed knit wool scarf in muted green tones.", tag: "Sage Contrast" }
  ];

  // ACTIVE SELECTIONS state
  const [selectedUpper, setSelectedUpper] = useState(uppers[0]);
  const [selectedLower, setSelectedLower] = useState(lowers[0]);
  const [selectedShoe, setSelectedShoe] = useState(shoes[0]);
  const [selectedAcc, setSelectedAcc] = useState(accessories[0]);

  // ACTIVE TAB IN THE CLOTHING DRAWER
  const [activeCategory, setActiveCategory] = useState<"upper" | "lower" | "shoes" | "acc">("upper");

  // RENDERED TRIAL RESULT STATE
  const [isRendering, setIsRendering] = useState(false);
  const [trialOutput, setTrialOutput] = useState<string | null>(null);

  // HARMONY CALCULATION
  const calculateHarmony = () => {
    let score = 88;
    // Boost base score slightly depending on combinations
    if (selectedUpper.id === "top-1" && selectedLower.id === "bot-2") score += 6; // Camel + Beige (high tonal matching)
    if (selectedUpper.id === "top-4" && selectedLower.id === "bot-4") score += 8; // White + Navy (impeccable contrast)
    if (selectedUpper.id === "top-3" && selectedLower.id === "bot-3") score += 4; // Hoodie + Cargo (great street styling)
    if (selectedUpper.id === "top-2" && selectedLower.id === "bot-1") score += 7; // Linen + Charcoal (modern clean)
    
    // Cap score at 99
    return Math.min(score, 99);
  };

  const handleTriggerTryOn = async () => {
    setIsRendering(true);
    try {
      const resp = await fetch("/api/virtual-tryon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userImage,
          outfitName: `Custom Mix: ${selectedUpper.name}`,
          outletPrompt: `An elegant custom combined look featuring a ${selectedUpper.name} (${selectedUpper.desc}), layered perfectly with ${selectedLower.name} (${selectedLower.desc}). Finished with ${selectedShoe.name} footwear and matching ${selectedAcc.name} accessory. Clean, high-contrast, premium studio fashion catalog profile.`,
          gender
        })
      });

      if (!resp.ok) throw new Error("Virtual trial room server error");
      const data = await resp.json();
      if (data.success && data.image) {
        setTrialOutput(data.image);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRendering(false);
    }
  };

  const handleSaveResult = () => {
    const customOutfit: Outfit = {
      id: `custom-mix-${Date.now()}`,
      name: `Atelier Custom: ${selectedUpper.name} & ${selectedLower.name}`,
      occasion: "Premium Custom",
      category: "minimal-luxury",
      description: `${selectedUpper.name} layered beautifully with ${selectedLower.name} trousers. Grounded by ${selectedShoe.name} and accented with ${selectedAcc.name}.`,
      whySuits: `Individually synthesized color blocks matching your seasonal palette: ${analysis.seasonalPalette}.`,
      accessories: [selectedAcc.name, "Custom Atelier Tailored Fitted Band"],
      confidenceScore: calculateHarmony(),
      searchKeyword: `${selectedUpper.name} ${selectedLower.name}`
    };
    onSaveOutfit(customOutfit);
  };

  const handleAddComboToShoppingList = () => {
    const itemUpper: ShoppingItem = {
      id: `shop-upper-${Date.now()}`,
      name: selectedUpper.name,
      brand: "Atelier Selected",
      price: "Rs. 2,999",
      store: "Myntra",
      searchQuery: `https://www.myntra.com/search?q=${encodeURIComponent(selectedUpper.name)}`,
      category: "Clothing"
    };
    const itemLower: ShoppingItem = {
      id: `shop-lower-${Date.now()}`,
      name: selectedLower.name,
      brand: "Atelier Selected",
      price: "Rs. 3,499",
      store: "Ajio",
      searchQuery: `https://www.ajio.com/search/?text=${encodeURIComponent(selectedLower.name)}`,
      category: "Clothing"
    };
    onAddToWishlist(itemUpper);
    onAddToWishlist(itemLower);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xl z-50 overflow-y-auto flex items-center justify-center p-4">
        
        {/* Workspace Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="w-full max-w-6xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          
          {/* LEFT COLUMN: VISUAL REPRESENTATION & HOTSPOT MARKERS (5 Cols) */}
          <div className="lg:col-span-5 bg-slate-950 p-6 flex flex-col justify-between border-r border-slate-800 relative min-h-[500px]">
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-gold-dark/10 border border-gold-dark/20 text-gold-accent rounded-lg">
                  <Sparkles className="w-4 h-4" />
                </span>
                <div>
                  <span className="text-[9px] font-mono tracking-widest text-gold-accent uppercase font-bold block">Live Virtual Tryon Lab</span>
                  <h4 className="text-sm font-display font-semibold text-white tracking-tight">Atelier Trial Room</h4>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 font-light mt-2">
                Click the hotspot pins over the mannequin body silhouette to jump directly into categories, then switch pieces!
              </p>
            </div>

            {/* Mannequin / Image Canvas with Hotspots */}
            <div className="relative w-full aspect-xs bg-slate-900/40 border border-slate-800/80 rounded-2xl overflow-hidden flex items-center justify-center my-6">
              
              {/* If we have rendered output, show it, otherwise show image with pins */}
              {trialOutput ? (
                <div className="absolute inset-0 z-25 group">
                  <img 
                    src={trialOutput} 
                    alt="Custom Draped Style Combination" 
                    className="w-full h-full object-cover" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 bg-black/80 backdrop-blur-sm border-t border-slate-800 flex justify-between items-center">
                    <span className="text-[9px] font-mono text-gold-accent uppercase">Live Draped Preview</span>
                    <button
                      onClick={() => setTrialOutput(null)}
                      className="px-2 py-1 bg-slate-900 hover:bg-slate-850 rounded text-[9px] font-mono text-slate-300 hover:text-white border border-slate-800"
                    >
                      RESET WORKSPACE
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Loader placeholder */}
              {isRendering && (
                <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md z-30 flex flex-col items-center justify-center text-center p-6 space-y-4">
                  <RefreshCw className="w-8 h-8 text-gold-accent animate-spin" />
                  <div>
                    <h5 className="font-display font-medium text-white text-xs">Assembling Your Bespoke Choice...</h5>
                    <p className="text-[10px] text-slate-500 font-light max-w-[200px] leading-relaxed mt-1">
                      Gemini is tailoring layers & adjusting shadow lines, please hold still.
                    </p>
                  </div>
                </div>
              )}

              {/* Mannequin base or user image */}
              {userImage ? (
                <img 
                  src={userImage} 
                  alt="Mannequin silhouette focus" 
                  className="w-full h-full object-cover opacity-60" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-700 p-8 text-center h-full">
                  <Shirt className="w-16 h-16 opacity-10 stroke-[1.2]" />
                  <p className="text-[11px] text-slate-600 mt-2 font-mono">STANDALONE MANNEQUIN MATRIX</p>
                </div>
              )}

              {/* ONLY SHOW INTERACTIVE HOTSPOT PINS IF NOT RENDERED PREVIEW */}
              {!trialOutput && !isRendering && (
                <>
                  {/* UPPER HOTSPOT PIN (Torso) */}
                  <div className="absolute top-[28%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-20">
                    <button
                      onClick={() => setActiveCategory("upper")}
                      className={`relative p-2.5 rounded-full transition-all duration-300 ${
                        activeCategory === "upper" 
                          ? "bg-gold-accent text-slate-950 scale-110 shadow-[0_0_20px_rgba(223,186,115,0.4)]" 
                          : "bg-slate-950/80 text-white hover:bg-slate-900 border border-slate-800"
                      }`}
                      title="Upper Garments"
                    >
                      <Shirt className="w-4 h-4" />
                      <span className="absolute -inset-1.5 rounded-full border border-gold-accent/30 animate-pulse pointer-events-none" />
                    </button>
                  </div>

                  {/* LOWER HOTSPOT PIN (Hips/Legs) */}
                  <div className="absolute top-[52%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-20">
                    <button
                      onClick={() => setActiveCategory("lower")}
                      className={`relative p-2.5 rounded-full transition-all duration-300 ${
                        activeCategory === "lower" 
                          ? "bg-gold-accent text-slate-950 scale-110 shadow-[0_0_20px_rgba(223,186,115,0.4)]" 
                          : "bg-slate-950/80 text-white hover:bg-slate-900 border border-slate-800"
                      }`}
                      title="Lower Garments"
                    >
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 3v12a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V3H6Z" />
                      </svg>
                      <span className="absolute -inset-1.5 rounded-full border border-gold-accent/30 animate-pulse pointer-events-none" />
                    </button>
                  </div>

                  {/* ACCESSORY OUTFIT PIN (Wrist/Shoulder) */}
                  <div className="absolute top-[40%] left-[32%] -translate-x-1/2 -translate-y-1/2 z-20">
                    <button
                      onClick={() => setActiveCategory("acc")}
                      className={`relative p-2.5 rounded-full transition-all duration-300 ${
                        activeCategory === "acc" 
                          ? "bg-gold-accent text-slate-950 scale-110 shadow-[0_0_20px_rgba(223,186,115,0.4)]" 
                          : "bg-slate-950/80 text-white hover:bg-slate-900 border border-slate-800"
                      }`}
                      title="Curated Accessories"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span className="absolute -inset-1.5 rounded-full border border-gold-accent/30 animate-pulse pointer-events-none" />
                    </button>
                  </div>

                  {/* FOOTWEAR PIN (Feet) */}
                  <div className="absolute bottom-[18%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-20">
                    <button
                      onClick={() => setActiveCategory("shoes")}
                      className={`relative p-2.5 rounded-full transition-all duration-300 ${
                        activeCategory === "shoes" 
                          ? "bg-gold-accent text-slate-950 scale-110 shadow-[0_0_20px_rgba(223,186,115,0.4)]" 
                          : "bg-slate-950/80 text-white hover:bg-slate-900 border border-slate-800"
                      }`}
                      title="Footwear Options"
                    >
                      <Footprints className="w-4 h-4" />
                      <span className="absolute -inset-1.5 rounded-full border border-gold-accent/30 animate-pulse pointer-events-none" />
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Atelier active build summary bar */}
            <div className="p-3.5 bg-slate-900/60 rounded-xl border border-slate-800/80 flex items-center justify-between">
              <div>
                <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase block">Atelier Match Rating</span>
                <span className="text-xs font-display font-semibold text-emerald-400">{calculateHarmony()}% Tonal Sync Harmony</span>
              </div>
              <div className="text-right">
                <span className="text-[9px] font-mono tracking-widest text-slate-500 uppercase block">Palette Target</span>
                <span className="text-xs font-display font-medium text-slate-300">{analysis.seasonalPalette.split(" ")[0] || "True"} season</span>
              </div>
            </div>

          </div>

          {/* RIGHT COLUMN: CLOTHING CATALOG CHOICE DRAWERS (7 Cols) */}
          <div className="lg:col-span-7 p-8 flex flex-col justify-between">
            <div>
              {/* Header inside right panel */}
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="font-display font-semibold text-lg text-white">Assemble Custom Profile</h3>
                  <p className="text-xs text-slate-400 mt-1 font-light">
                    Mix, layer, and test individual components directly in our wardrobe slider deck.
                  </p>
                </div>
                
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Categorized Wardrobe Tabs */}
              <div className="flex border-b border-light border-slate-800 mb-6 gap-4">
                {(["upper", "lower", "shoes", "acc"] as const).map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className={`pb-3 px-1 text-xs font-display tracking-wider font-semibold uppercase relative capitalize transition-all ${
                      activeCategory === cat ? "text-gold-accent" : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {cat === "acc" ? "Accessories" : cat}
                    {activeCategory === cat && (
                      <motion.div
                        layoutId="active-trial-indicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-gold-accent"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* Active Wardrobe Clothing Rack Item List */}
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
                {activeCategory === "upper" && uppers.map((item) => {
                  const active = selectedUpper.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedUpper(item)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        active 
                          ? "bg-gold-dark/5 border-gold-accent/45 shadow-[0_4px_12px_rgba(223,186,115,0.06)]" 
                          : "bg-slate-900/60 border-slate-850 hover:border-slate-800"
                      }`}
                    >
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-display font-semibold text-white">{item.name}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-950 text-[8px] font-mono uppercase text-gold-accent/80 border border-gold-accent/10">
                            {item.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-light leading-snug">{item.desc}</p>
                      </div>

                      <div className={`p-1.5 rounded-full ${active ? "bg-gold-accent text-slate-950" : "bg-slate-950 text-slate-500 border border-slate-800"}`}>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                    </div>
                  );
                })}

                {activeCategory === "lower" && lowers.map((item) => {
                  const active = selectedLower.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedLower(item)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        active 
                          ? "bg-gold-dark/5 border-gold-accent/45 shadow-[0_4px_12px_rgba(223,186,115,0.06)]" 
                          : "bg-slate-900/60 border-slate-850 hover:border-slate-800"
                      }`}
                    >
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-display font-semibold text-white">{item.name}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-950 text-[8px] font-mono uppercase text-gold-accent/80 border border-gold-accent/10">
                            {item.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-light leading-snug">{item.desc}</p>
                      </div>

                      <div className={`p-1.5 rounded-full ${active ? "bg-gold-accent text-slate-950" : "bg-slate-950 text-slate-500 border border-slate-800"}`}>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                    </div>
                  );
                })}

                {activeCategory === "shoes" && shoes.map((item) => {
                  const active = selectedShoe.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedShoe(item)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        active 
                          ? "bg-gold-dark/5 border-gold-accent/45 shadow-[0_4px_12px_rgba(223,186,115,0.06)]" 
                          : "bg-slate-900/60 border-slate-850 hover:border-slate-800"
                      }`}
                    >
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-display font-semibold text-white">{item.name}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-950 text-[8px] font-mono uppercase text-gold-accent/80 border border-gold-accent/10">
                            {item.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-light leading-snug">{item.desc}</p>
                      </div>

                      <div className={`p-1.5 rounded-full ${active ? "bg-gold-accent text-slate-950" : "bg-slate-950 text-slate-500 border border-slate-800"}`}>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                    </div>
                  );
                })}

                {activeCategory === "acc" && accessories.map((item) => {
                  const active = selectedAcc.id === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedAcc(item)}
                      className={`p-4 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                        active 
                          ? "bg-gold-dark/5 border-gold-accent/45 shadow-[0_4px_12px_rgba(223,186,115,0.06)]" 
                          : "bg-slate-900/60 border-slate-850 hover:border-slate-800"
                      }`}
                    >
                      <div className="space-y-1 pr-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-display font-semibold text-white">{item.name}</span>
                          <span className="px-2 py-0.5 rounded bg-slate-950 text-[8px] font-mono uppercase text-gold-accent/80 border border-gold-accent/10">
                            {item.tag}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-light leading-snug">{item.desc}</p>
                      </div>

                      <div className={`p-1.5 rounded-full ${active ? "bg-gold-accent text-slate-950" : "bg-slate-950 text-slate-500 border border-slate-800"}`}>
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Outfit Summary HUD & Active Button Controls */}
            <div className="mt-8 pt-6 border-t border-slate-800 space-y-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-950/40 p-4 rounded-2xl border border-slate-850">
                <div className="space-y-0.5">
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">1. Selected Top</span>
                  <span className="text-xs font-medium text-white block truncate">{selectedUpper.name}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">2. Selected Bottom</span>
                  <span className="text-xs font-medium text-white block truncate">{selectedLower.name}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">3. Footwear</span>
                  <span className="text-xs font-medium text-white block truncate">{selectedShoe.name}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[8px] font-mono text-slate-500 uppercase tracking-wider block">4. Accessory Accent</span>
                  <span className="text-xs font-medium text-white block truncate">{selectedAcc.name}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleTriggerTryOn}
                  disabled={isRendering}
                  className="flex-1 py-3 px-6 rounded-xl bg-gradient-to-r from-gold-dark to-gold-accent hover:from-gold-accent hover:to-gold-light text-slate-950 font-display font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg disabled:opacity-45"
                >
                  {isRendering ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Draping trial layers...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-slate-950" />
                      Assemble & Drape Custom Outfit
                    </>
                  )}
                </button>

                {trialOutput && (
                  <>
                    <button
                      onClick={handleSaveResult}
                      className="px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-gold-accent hover:text-white border border-slate-705 text-xs font-display font-medium uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
                      title="Save custom combo outfit to Lookbook"
                    >
                      <Bookmark className="w-4 h-4" />
                      Save Look
                    </button>

                    <button
                      onClick={handleAddComboToShoppingList}
                      className="px-5 py-3 rounded-xl bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-display font-medium uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5"
                    >
                      Sync Shop Links
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}

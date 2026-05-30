import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Sparkles, Camera, Bookmark, HelpCircle, RefreshCw, 
  Palette, ShoppingBag, Heart, User, Compass, ServerCrash 
} from "lucide-react";

import { StyleAnalysis, Outfit, ColorPalette, ShoppingItem, ChatMessage, UserSession } from "./types";
import LandingPage from "./components/LandingPage";
import UploadSection from "./components/UploadSection";
import StyleLoader from "./components/StyleLoader";
import StyleAnalysisResult from "./components/StyleAnalysisResult";
import ChatbotBuddy from "./components/ChatbotBuddy";
import Dashboard from "./components/Dashboard";

const DEFAULT_SESSION: UserSession = {
  gender: "unisex",
  name: "Guest Visionary",
  stylePreferences: ["Minimalist Luxury"],
  analysis: null,
  outfits: [],
  palettes: [],
  savedOutfits: [],
  savedPalettes: [],
  wishlistItems: [],
  chatHistory: [],
  tryOnGallery: []
};

export default function App() {
  const [activePage, setActivePage] = useState<"landing" | "studio" | "dashboard">("landing");
  const [session, setSession] = useState<UserSession>(() => {
    try {
      const saved = localStorage.getItem("my_buddy_session");
      return saved ? JSON.parse(saved) : DEFAULT_SESSION;
    } catch {
      return DEFAULT_SESSION;
    }
  });

  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGeneratingReply, setIsGeneratingReply] = useState(false);
  const [notify, setNotify] = useState<{ text: string; type: "success" | "info" } | null>(null);

  // Synchronize state with Local Storage
  useEffect(() => {
    localStorage.setItem("my_buddy_session", JSON.stringify(session));
  }, [session]);

  const showToast = (text: string, type: "success" | "info" = "success") => {
    setNotify({ text, type });
    setTimeout(() => setNotify(null), 3000);
  };

  // Perform full image-style API analysis
  const handleStyleAnalysis = async (imageSrc: string, customOccasion?: string) => {
    setIsAnalyzing(true);
    setActivePage("studio");
    try {
      const resp = await fetch("/api/analyze-style", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image: imageSrc,
          gender: session.gender,
          occasion: customOccasion || "college",
          stylePreferences: session.stylePreferences
        })
      });

      if (!resp.ok) {
        throw new Error("Analysis request failed.");
      }

      const data = await resp.json();
      
      setSession((prev) => ({
        ...prev,
        analysis: data.analysis || null,
        outfits: data.recommendedOutfits || [],
        palettes: data.palettes || []
      }));
      
      showToast("Bespoke styling analysis ready!", "success");
    } catch (err: any) {
      console.error(err);
      showToast("Oops, service was offline, showing elegant demo lookbook instead!", "info");
      // Fallback fallback response to ensure resilience
      fetchDemoLookbook(customOccasion || "college");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const fetchDemoLookbook = async (occ: string) => {
    setIsAnalyzing(true);
    try {
      // Trigger local mock response safely by hitting standard proxy with mock key
      const resp = await fetch("/api/analyze-style", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: null, gender: session.gender, occasion: occ, stylePreferences: session.stylePreferences })
      });
      const data = await resp.json();
      setSession((prev) => ({
        ...prev,
        analysis: data.analysis || null,
        outfits: data.recommendedOutfits || [],
        palettes: data.palettes || []
      }));
    } catch {
      showToast("Lookbook compilation failed.", "info");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Occasion Re-filtering
  const handleRefreshByOccasion = (occ: string) => {
    if (uploadedBase64) {
      handleStyleAnalysis(uploadedBase64, occ);
    } else {
      fetchDemoLookbook(occ);
    }
  };

  // Saved components controllers
  const handleSaveOutfit = (outfit: Outfit) => {
    const exists = session.savedOutfits.some((o) => o.id === outfit.id || o.name === outfit.name);
    if (exists) {
      // Toggle off (unpin)
      setSession((prev) => ({
        ...prev,
        savedOutfits: prev.savedOutfits.filter((o) => o.id !== outfit.id && o.name !== outfit.name)
      }));
      showToast("Removed from Lookbook.", "info");
    } else {
      setSession((prev) => ({
        ...prev,
        savedOutfits: [...prev.savedOutfits, outfit]
      }));
      showToast("Outfit pinned to Dashboard!", "success");
    }
  };

  const handleSavePalette = (palette: ColorPalette) => {
    const exists = session.savedPalettes.some((p) => p.name === palette.name);
    if (exists) {
      setSession((prev) => ({
        ...prev,
        savedPalettes: prev.savedPalettes.filter((p) => p.name !== palette.name)
      }));
      showToast("Tonal palette unpinned.", "info");
    } else {
      setSession((prev) => ({
        ...prev,
        savedPalettes: [...prev.savedPalettes, palette]
      }));
      showToast("Palette saved successfully!", "success");
    }
  };

  const handleAddToWishlist = (item: ShoppingItem) => {
    const exists = session.wishlistItems.some((w) => w.id === item.id);
    if (exists) {
      setSession((prev) => ({
        ...prev,
        wishlistItems: prev.wishlistItems.filter((w) => w.id !== item.id)
      }));
      showToast("Item unpinned from wishlist.", "info");
    } else {
      setSession((prev) => ({
        ...prev,
        wishlistItems: [...prev.wishlistItems, item]
      }));
      showToast("Added to Bespoke Shopping List!", "success");
    }
  };

  // Chat message companion
  const handleSendChatMessage = async (msgText: string) => {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: msgText,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    const updatedHistory = [...session.chatHistory, userMsg];
    setSession((prev) => ({ ...prev, chatHistory: updatedHistory }));
    setIsGeneratingReply(true);

    try {
      const resp = await fetch("/api/buddy-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatHistory: updatedHistory,
          userMessage: msgText,
          analysis: session.analysis,
          gender: session.gender,
          occasion: "college"
        })
      });

      const data = await resp.json();
      const buddyMsg: ChatMessage = {
        id: `buddy-${Date.now()}`,
        sender: "buddy",
        text: data.reply || "I am processing that look lookbook. Ask me any details!",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };

      setSession((prev) => ({
        ...prev,
        chatHistory: [...prev.chatHistory, buddyMsg]
      }));
    } catch {
      // Fallback offline message
      const buddyMsg: ChatMessage = {
        id: `buddy-${Date.now()}`,
        sender: "buddy",
        text: "I am currently syncing local buffers offline! Connect your keys in Settings to unlock style analysis.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setSession((prev) => ({ ...prev, chatHistory: [...prev.chatHistory, buddyMsg] }));
    } finally {
      setIsGeneratingReply(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-slate-950 font-sans text-slate-100 flex flex-col justify-between overflow-x-hidden">
      
      {/* Dynamic Toast Alerts */}
      <AnimatePresence>
        {notify && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 transform -translate-x-1/2 z-50 flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-slate-900 border border-gold-accent/20 text-xs font-medium tracking-wide text-white shadow-2xl backdrop-blur-md"
          >
            <Sparkles className="w-4 h-4 text-gold-accent animate-pulse" />
            {notify.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Styled Top Header Navigation */}
      <header className="relative z-30 bg-slate-950/40 border-b border-slate-900/60 backdrop-blur-md sticky top-0 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo Brand with typography pairings */}
          <button 
            onClick={() => setActivePage("landing")}
            className="flex items-center gap-2 text-left bg-transparent border-0 cursor-pointer focus:outline-none"
          >
            <div className="p-2 bg-slate-900 rounded-xl border border-gold-dark/20 text-gold-accent">
              <Sparkles className="w-5 h-5 text-gold-accent" />
            </div>
            <div>
              <span className="font-display font-black text-lg text-white tracking-widest uppercase">My Buddy</span>
              <span className="block text-[8px] font-mono tracking-[0.2em] font-medium text-gold-accent uppercase -mt-1">
                AI FASHION ATELIER
              </span>
            </div>
          </button>

          {/* Quick Menu toggles */}
          <nav className="flex items-center gap-1.5 sm:gap-4 text-xs font-display tracking-widest font-bold uppercase text-slate-400">
            <button
              onClick={() => setActivePage("landing")}
              id="menu-landing"
              className={`px-3 py-2 rounded-lg transition-all ${
                activePage === "landing" ? "text-gold-accent bg-slate-900/40" : "hover:text-white"
              }`}
            >
              Discover
            </button>
            <button
              onClick={() => {
                setActivePage("studio");
              }}
              id="menu-studio"
              className={`px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 ${
                activePage === "studio" ? "text-gold-accent bg-slate-900/40" : "hover:text-white"
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Studio
            </button>
            <button
              onClick={() => setActivePage("dashboard")}
              id="menu-dashboard"
              className={`px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 ${
                activePage === "dashboard" ? "text-gold-accent bg-slate-900/40" : "hover:text-white"
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              Lookbook
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container Views routers */}
      <main className="flex-1 relative">
        <AnimatePresence mode="wait">
          
          {/* LANDING VIEW */}
          {activePage === "landing" && (
            <motion.div
              key="landing-route"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <LandingPage
                onStartUpload={() => setActivePage("studio")}
                onTryDemo={() => {
                  setSession((prev) => ({ ...prev, gender: "male" }));
                  fetchDemoLookbook("college");
                }}
              />
            </motion.div>
          )}

          {/* ACTIVE ATELIER STUDIO VIEW */}
          {activePage === "studio" && (
            <motion.div
              key="studio-route"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              {isAnalyzing ? (
                <StyleLoader />
              ) : session.analysis ? (
                <StyleAnalysisResult
                  analysis={session.analysis}
                  outfits={session.outfits}
                  palettes={session.palettes}
                  userImage={uploadedBase64}
                  onRefreshByOccasion={handleRefreshByOccasion}
                  onSaveOutfit={handleSaveOutfit}
                  onSavePalette={handleSavePalette}
                  savedOutfits={session.savedOutfits}
                  savedPalettes={session.savedPalettes}
                  onAddToWishlist={handleAddToWishlist}
                  wishlistItems={session.wishlistItems}
                  gender={session.gender}
                />
              ) : (
                <UploadSection
                  onImageSelected={(base64) => {
                    setUploadedBase64(base64);
                    if (base64) {
                      handleStyleAnalysis(base64, "college");
                    }
                  }}
                  onProceedWithDemo={() => {
                    fetchDemoLookbook("college");
                  }}
                  gender={session.gender}
                  onGenderChange={(g) => setSession((prev) => ({ ...prev, gender: g }))}
                  stylePreferences={session.stylePreferences}
                  onStylePreferencesChange={(styles) => setSession((prev) => ({ ...prev, stylePreferences: styles }))}
                />
              )}
            </motion.div>
          )}

          {/* LOOKBOOK RESERVOIR DASHBOARD VIEW */}
          {activePage === "dashboard" && (
            <motion.div
              key="dashboard-route"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
            >
              <Dashboard
                savedOutfits={session.savedOutfits}
                savedPalettes={session.savedPalettes}
                wishlistItems={session.wishlistItems}
                userImage={uploadedBase64}
                onRemoveOutfit={handleSaveOutfit}
                onRemovePalette={handleSavePalette}
                onRemoveWishlist={handleAddToWishlist}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Persistent floating context-aware Chatbot "Buddy" */}
      <ChatbotBuddy
        analysis={session.analysis}
        occasion="college"
        gender={session.gender}
        chatHistory={session.chatHistory}
        onSendMessage={handleSendChatMessage}
        isGeneratingReply={isGeneratingReply}
      />

      {/* Minimal Signature Footer */}
      <footer className="py-8 bg-slate-950 px-6 border-t border-slate-900 text-center text-xs text-slate-500 font-light">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; {new Date().getFullYear()} My Buddy Atelier. All styling rights preserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-gold-accent transition-colors">Privacy Principles</a>
            <a href="#" className="hover:text-gold-accent transition-colors">Atelier Terminology</a>
          </div>
        </div>
      </footer>

    </div>
  );
}

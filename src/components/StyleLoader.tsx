import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Compass } from "lucide-react";

const STEPS = [
  "Mapping shoulder alignment & body proportions...",
  "Calibrating skin tint undertones against color matrices...",
  "Extracting facial angles & symmetry metrics...",
  "Running pigment-tint seasonal classification...",
  "Assembling catalog wardrobe configurations...",
  "Braising direct shopping matches on Myntra and Ajio..."
];

export default function StyleLoader() {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 1 ? prev + 1 : 0));
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] text-center px-6 relative overflow-hidden">
      {/* Cinematic grid overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(223,186,115,0.06),transparent_60%)]" />

      {/* Animated Orbit Loader */}
      <div className="relative w-44 h-44 mb-10 flex items-center justify-center">
        {/* Outer slow golden rotating ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full border border-dashed border-gold-accent/30 p-2"
        />

        {/* Medium pulsing glow ring */}
        <motion.div
          animate={{ scale: [0.95, 1.05, 0.95], opacity: [0.3, 0.8, 0.3] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-4 rounded-full border border-gold-dark/20 bg-gold-dark/5 shadow-[0_0_40px_rgba(197,160,89,0.1)]"
        />

        {/* Core rotating compass */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          className="z-10 w-16 h-16 rounded-full bg-slate-900 border border-gold-accent flex items-center justify-center shadow-lg"
        >
          <Compass className="w-8 h-8 text-gold-accent" />
        </motion.div>

        {/* Sparkly decorative floating nodes */}
        <motion.div
          animate={{ y: [-10, 10, -10] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-2 right-4 text-gold-accent"
        >
          <Sparkles className="w-5 h-5" />
        </motion.div>
      </div>

      <h3 className="font-display font-medium text-2xl tracking-wide text-white">
        Analyzing Your Style...
      </h3>
      
      {/* Animated Text Cues */}
      <div className="h-10 mt-4 flex items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.p
            key={currentStep}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="text-xs font-mono text-gold-accent/80 tracking-widest uppercase font-light"
          >
            {STEPS[currentStep]}
          </motion.p>
        </AnimatePresence>
      </div>

      <p className="text-xs text-slate-500 max-w-sm mt-8 font-light italic leading-relaxed">
        “Style is a way to say who you are without having to speak.” <br />&mdash; Rachel Zoe
      </p>
    </div>
  );
}

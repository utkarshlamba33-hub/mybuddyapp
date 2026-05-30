import { motion } from "motion/react";
import { Camera, Sparkles, Shirt, Palette, MessageSquare, ArrowRight, Star } from "lucide-react";

interface LandingPageProps {
  onStartUpload: () => void;
  onTryDemo: () => void;
}

export default function LandingPage({ onStartUpload, onTryDemo }: LandingPageProps) {
  const features = [
    {
      icon: <Camera className="w-6 h-6 text-gold-accent" />,
      title: "User Portrait Analysis",
      description: "Analyze your facial contours, shoulder posture, and pigment tones securely with professional AI vision."
    },
    {
      icon: <Shirt className="w-6 h-6 text-gold-accent" />,
      title: "Virtual Trial Try-On",
      description: "Witness photorealistic renders of recommended dress styles keeping your physical traits completely natural."
    },
    {
      icon: <Palette className="w-6 h-6 text-gold-accent" />,
      title: "Color Science Palettes",
      description: "Generate highly bespoke undertone-matched visual swatches and seasonal outfit coordination palettes."
    },
    {
      icon: <MessageSquare className="w-6 h-6 text-gold-accent" />,
      title: "Continuous Fashion Companion",
      description: "Interact with Buddy, your elite AI concierge chatbot who answers sizing, occasion drapes, and confidence queries."
    }
  ];

  const showcaseLooks = [
    {
      title: "Milanese Linen Statement",
      tag: "SMART CASUAL",
      img: "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=600&auto=format&fit=crop",
      quote: "Breezy and structurally immaculate."
    },
    {
      title: "Monaco Minimal Luxury",
      tag: "QUIET LUXURY",
      img: "https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=600&auto=format&fit=crop",
      quote: "Timeless tailoring in rich woolen navy."
    },
    {
      title: "Soho Utility Outerwear",
      tag: "STREETWEAR",
      img: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop",
      quote: "Relaxed geometry and earthy layers."
    }
  ];

  return (
    <div className="relative min-h-screen bg-slate-950 font-sans text-slate-100 overflow-x-hidden">
      {/* Decorative ambient blurred nodes */}
      <div className="absolute top-0 right-0 w-[45%] h-[400px] bg-sky-950/20 blur-[100px] rounded-full" />
      <div className="absolute top-1/4 -left-20 w-[400px] h-[400px] bg-amber-950/15 blur-[120px] rounded-full" />

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-6 pt-24 pb-16 lg:pt-36 flex flex-col items-center text-center">
        {/* Elite Premium Fashion Badge */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-gold-dark/30 text-xs tracking-[0.25em] text-gold-accent font-display mb-6 uppercase"
        >
          <Sparkles className="w-3 h-3 text-gold-accent" />
          The Ultimate Virtual Stylist Atelier
        </motion.div>

        {/* Primary Title with Typography Pairing */}
        <motion.h1 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="font-display font-black text-4xl sm:text-6xl lg:text-7xl tracking-tight text-white max-w-4xl leading-[1.1]"
        >
          Your AI Fashion <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-accent via-gold-light to-white">Buddy</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl font-light leading-relaxed"
        >
          Upload your photo and instantly discover personalized outfits, AI-generated fashion looks, matching colors, and shopping recommendations.
        </motion.p>

        {/* Call to Actions (Interactive Buttons) */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-wrap gap-4 justify-center"
        >
          <button
            onClick={onStartUpload}
            id="btn-upload-landing"
            className="px-8 py-4 rounded-full bg-gradient-to-r from-gold-dark to-gold-accent hover:from-gold-accent hover:to-gold-light text-slate-950 font-display font-semibold transition-all duration-300 transform hover:-translate-y-1 shadow-[0_8px_30px_rgb(197,160,89,0.15)] flex items-center gap-2 text-sm uppercase tracking-wider"
          >
            <Camera className="w-4 h-4 text-slate-950" />
            Upload Photo
          </button>
          
          <button
            onClick={onTryDemo}
            id="btn-demo-landing"
            className="px-8 py-4 rounded-full bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-gold-accent/40 text-white font-display transition-all duration-300 transform hover:-translate-y-1 flex items-center gap-2 text-sm uppercase tracking-wider"
          >
            <Sparkles className="w-4 h-4 text-gold-accent" />
            Try Demo Lookbook
          </button>
        </motion.div>
      </section>

      {/* Styled Outfit Presentation Section */}
      <section className="relative py-16 bg-slate-950 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="font-display font-bold text-2xl sm:text-4xl text-white tracking-tight">The Virtual High-Fashion Lookbook</h2>
            <p className="text-slate-400 mt-2 font-light">Explore a curated gallery of aesthetic seasonal arrangements created by Buddy</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {showcaseLooks.map((look, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 * idx }}
                whileHover={{ y: -6 }}
                className="group relative h-[440px] rounded-3xl overflow-hidden bg-slate-900 border border-slate-800"
              >
                {/* Background image & gradient overlay */}
                <img 
                  src={look.img} 
                  alt={look.title} 
                  className="w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-700" 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />

                {/* Card labels */}
                <div className="absolute bottom-6 left-6 right-6 z-10">
                  <span className="inline-block px-3 py-1 rounded-full bg-gold-dark/20 backdrop-blur-sm border border-gold-accent/30 text-[10px] font-display text-gold-accent tracking-widest font-semibold uppercase mb-3">
                    {look.tag}
                  </span>
                  <h3 className="text-xl font-display font-bold text-white group-hover:text-gold-accent transition-colors duration-300">{look.title}</h3>
                  <p className="text-xs text-slate-300 mt-1 italic opacity-85 font-light">“{look.quote}”</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Core Capabilities Showcase */}
      <section className="relative py-20 bg-slate-900/40 border-t border-slate-900 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <span className="font-display tracking-[0.2em] text-xs text-gold-accent uppercase block mb-3 font-semibold">&bull; Bespoke AI Technology</span>
              <h2 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">Advanced Computer Vision Meets Milanese Aesthetics</h2>
              <p className="text-slate-400 mt-4 leading-relaxed font-light">
                My Buddy is more than just a software algorithm. We've combined color chromatics, sizing proportions metrics, and Generative AI to provide a highly secure, completely hyper-personalized fashion advisor in your pocket.
              </p>

              {/* Mini Styling Stats */}
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-slate-800 pt-8">
                <div>
                  <span className="block font-display font-bold text-2xl text-white">99%</span>
                  <span className="text-[11px] text-slate-500 font-medium tracking-wider uppercase mt-1 block">Style Matching</span>
                </div>
                <div>
                  <span className="block font-display font-bold text-2xl text-white">HD</span>
                  <span className="text-[11px] text-slate-500 font-medium tracking-wider uppercase mt-1 block">Generative Quality</span>
                </div>
                <div>
                  <span className="block font-display font-bold text-2xl text-white">Instant</span>
                  <span className="text-[11px] text-slate-500 font-medium tracking-wider uppercase mt-1 block">Try-On Speed</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {features.map((feat, idx) => (
                <div 
                  key={idx} 
                  className="p-6 rounded-2xl bg-slate-900 border border-slate-850 hover:border-gold-accent/20 transition-all duration-300"
                >
                  <div className="p-3 bg-slate-950 w-fit rounded-xl border border-slate-800 mb-4">
                    {feat.icon}
                  </div>
                  <h3 className="font-display font-semibold text-lg text-white">{feat.title}</h3>
                  <p className="text-xs text-slate-400 mt-2 font-light leading-relaxed">{feat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Styled Review Section */}
      <section className="relative py-16 bg-slate-950 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <div className="flex justify-center gap-1 mb-4 text-gold-accent">
            <Star className="w-5 h-5 fill-gold-accent" />
            <Star className="w-5 h-5 fill-gold-accent" />
            <Star className="w-5 h-5 fill-gold-accent" />
            <Star className="w-5 h-5 fill-gold-accent" />
            <Star className="w-5 h-5 fill-gold-accent" />
          </div>
          <p className="text-xl text-slate-300 italic font-light">
            “My Buddy totally revived my wardrobe matching. The color palettes generated matched my exact skin undertone, and being able to search directly on Myntra saved me hours.”
          </p>
          <div className="mt-4">
            <span className="block font-display font-semibold text-white">Siddharth Sharma</span>
            <span className="text-xs text-slate-500 mt-0.5 block">Premium Elite Stylist Member</span>
          </div>
        </div>
      </section>
    </div>
  );
}

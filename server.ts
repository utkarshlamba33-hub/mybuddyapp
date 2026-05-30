import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Apply raw body sizing limits for base64 photo streams
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy initializer for Gemini client
let geminiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is missing.");
    }
    geminiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY_FOR_STANDALONE_DEV",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return geminiClient;
}

// Ensure safe environment API key check
app.get("/api/config", (req, res) => {
  res.json({
    hasApiKey: !!process.env.GEMINI_API_KEY,
  });
});

// Endpoint: AI Fashion/Style Analysis
app.post("/api/analyze-style", async (req, res) => {
  try {
    const { image, gender, occasion, stylePreferences } = req.body;
    const ai = getGeminiClient();

    if (!process.env.GEMINI_API_KEY) {
      // Return beautiful mock response for local fallback preview
      return res.json(createPremiumMockResponse(gender || "unisex", occasion || "college"));
    }

    let contentsParts: any[] = [];

    if (image && image.includes("base64,")) {
      const base64Data = image.split("base64,")[1];
      const mimeType = image.split(";")[0].split(":")[1] || "image/jpeg";
      
      contentsParts.push({
        inlineData: {
          mimeType,
          data: base64Data,
        }
      });
    }

    const sysInstruction = `You are a master haute couture fashion consultant, senior stylist, and color theory expert working in Milan and Paris.
Analyze the user's uploaded photo (or general style preferences if photo is generic) to deduce their styling profile based on:
1. Gender: ${gender || "unisex"}.
2. Main Occasion: ${occasion || "Casual Daily"}.
3. Style Direction: ${stylePreferences?.join(", ") || "Minimal luxury, sleek modern"}.

Assess skin undertone (Cool Summer, Warm Spring, Deep Autumn, Bright Winter, etc.), face shape (oval, square, round, etc.), body structure (Athletic, Trapezoid, Rectangle, Hourglass, Triangle, etc.), and their current styling features.
Based on this analysis, generate:
1. Detailed analysis traits.
2. A list of 4 highly bespoke curated outfit styles suited specifically to this person, focusing on the selected occasion (${occasion || "Casual Daily"}).
3. Three trending seasonal high-fashion matching color palettes with visual hex color swatches.
4. Specific styling explanations, styling checklist, shopping match details, and accessories.

Provide the exact responses structure conforming STRICTLY to the requested JSON response schema.`;

    contentsParts.push({
      text: "Perform premium style and color undertone analysis. Output a rich, structured style design solution matching the JSON schema precisely."
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contentsParts,
      config: {
        systemInstruction: sysInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.OBJECT,
              properties: {
                skinTone: { type: Type.STRING, description: "Detailed description of their skin tone/undertone like Warm Spring, Deep Warm Gold, or Radiant Cool Olive" },
                faceShape: { type: Type.STRING, description: "Deduce face shapes like Oval, Soft Angular Square, or Balanced Round" },
                bodyType: { type: Type.STRING, description: "Body silhouette like Trapezoid, Lean Athletic, Rectangular Minimal, etc." },
                currentStyle: { type: Type.STRING, description: "A summary of their current visible dressing aesthetic" },
                compatibility: { type: Type.STRING, description: "How their style profile matches global fashion trends" },
                seasonalPalette: { type: Type.STRING, description: "Their perfect seasonal color classification like Soft Summer or Deep Autumn" },
                matchingPossibilities: { type: Type.STRING, description: "An energetic stylist recommendation summary" }
              },
              required: ["skinTone", "faceShape", "bodyType", "currentStyle", "compatibility", "seasonalPalette", "matchingPossibilities"]
            },
            recommendedOutfits: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Short, high-concept premium name of the outfit look (e.g. 'Milanese Linen Statement')" },
                  occasion: { type: Type.STRING, description: "E.g. Office, College, Wedding, date-night" },
                  category: { type: Type.STRING, description: "Must be one of: casual, streetwear, smart casual, office, party, date-night, wedding, minimal-luxury, summer, winter, college" },
                  description: { type: Type.STRING, description: "Comprehensive breakdown of upper, lower, outer, and footwear garments" },
                  whySuits: { type: Type.STRING, description: "Stylist explanation of why this suits their skin undertone and body type" },
                  accessories: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "3-4 premium accessory matches (e.g. minimalist gold hoops, silver chronometer, matte charcoal tote)"
                  },
                  confidenceScore: { type: Type.INTEGER, description: "A calculated fit trust percentage from 85 to 99" },
                  searchKeyword: { type: Type.STRING, description: "A focused search query for Myntra/Ajio (e.g. 'Navy Blue Tailored Blazer Linen')" }
                },
                required: ["name", "occasion", "category", "description", "whySuits", "accessories", "confidenceScore", "searchKeyword"]
              }
            },
            palettes: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING, description: "Name of the color palette (e.g. 'Golden Hour Warmth')" },
                  swatches: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Exactly 4 hex color keys matching this color rule (e.g. ['#1A2B4C', '#F2E8CF', ...])"
                  },
                  description: { type: Type.STRING, description: "Bespoke color science description of how to layer these together" },
                  matchingAccessories: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Bespoke accessories supporting the palette"
                  }
                },
                required: ["name", "swatches", "description", "matchingAccessories"]
              }
            }
          },
          required: ["analysis", "recommendedOutfits", "palettes"]
        }
      }
    });

    const parsedData = JSON.parse(response.text || "{}");
    res.json(parsedData);
  } catch (error: any) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: error.message || "Failed to analyze fashion traits" });
  }
});

// Endpoint: AI Virtual Try-On via Gemini 2.5 Image-to-Image / Generation
app.post("/api/virtual-tryon", async (req, res) => {
  try {
    const { userImage, outfitName, outletPrompt, gender } = req.body;
    const ai = getGeminiClient();

    if (!process.env.GEMINI_API_KEY) {
      // Fallback illustration overlay
      return res.json({
        success: true,
        image: createFallbackStyleMagazineUrl(userImage, outfitName, gender || "unisex"),
        isFallback: true
      });
    }

    let inlineImage: any = null;
    if (userImage && userImage.includes("base64,")) {
      const base64Data = userImage.split("base64,")[1];
      const mimeType = userImage.split(";")[0].split(":")[1] || "image/jpeg";
      inlineImage = {
        data: base64Data,
        mimeType
      };
    }

    try {
      // We call the recommended gemini-2.5-flash-image for image generation/editing tasks.
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-image",
        contents: {
          parts: [
            ...(inlineImage ? [{ inlineData: inlineImage }] : []),
            {
              text: `Generate a premium high-definition editorial fashion catalog photograph of the person in this source photo trying on a new custom styled outfit.
Outfit Look: ${outfitName}.
Outfit Outfit Composition: ${outletPrompt}.
Style Context: Elegant studio background, flattering warm fashion lighting, perfectly fit proportions, cinematic editorial quality. Output ONLY the resulting visual try-on illustration image.`
            }
          ]
        },
        config: {
          imageConfig: {
            aspectRatio: "3:4"
          }
        }
      });

      // Filter and isolate inlineData from the returned parts
      let generatedBase64: string | null = null;
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            generatedBase64 = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
            break;
          }
        }
      }

      if (generatedBase64) {
        return res.json({
          success: true,
          image: generatedBase64,
          isFallback: false
        });
      } else {
        throw new Error("No image data returned from image model.");
      }
    } catch (imageModelError: any) {
      console.warn("Image Generation failed, employing gorgeous fallback magazine engine:", imageModelError);
      return res.json({
        success: true,
        image: createFallbackStyleMagazineUrl(userImage, outfitName, gender || "unisex"),
        isFallback: true
      });
    }
  } catch (error: any) {
    console.error("Tryon Service Error:", error);
    res.status(500).json({ error: error.message || "Could not spin up style trial" });
  }
});

// Endpoint: Context-Aware Fashion Chatbot Buddy
app.post("/api/buddy-chat", async (req, res) => {
  try {
    const { chatHistory, userMessage, analysis, gender, occasion } = req.body;
    const ai = getGeminiClient();

    if (!process.env.GEMINI_API_KEY) {
      return res.json({
        reply: `Hello! I am Buddy, your AI Fashion Stylist. 💐 

Since I am running in local offline demo mode, let me give you a personalized tip: 
If you choose a **${occasion || "smart-casual"}** look, remember that matching **tapered dark trousers with clean, contrasting sneakers** is a bulletproof way to level up your stance!

*(To activate my full brain with deep conversational context, add your GEMINI_API_KEY in Settings > Secrets!)*`
      });
    }

    const sysInstruction = `You are "Buddy", a charming, world-class personal fashion styling companion.
Your user is chatting with you about fashion styling, clothing selections, custom occasion recommendations, and how to look best.
You must be supportive, highly knowledgeable, and extremely helpful.

User Context:
- Gender preference: ${gender || "unisex"}
- Current Occasion focus: ${occasion || "Casual Style"}
- User Style Profile: ${analysis ? JSON.stringify(analysis) : "Currently analyzing photo"}

Always address style suggestions in a stylish, crisp, encouraging manner. Talk like an elite boutique stylist. Keep answers under 120 words unless they ask for a detailed shopping breakdown. Reference skin tones, body shape, and outfit details if available in User Context. Never use markdown table structures, use elegant bullet points instead.`;

    // Map chatHistory to the conversational list of contents
    const contents: any[] = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      chatHistory.forEach((msg: any) => {
        contents.push({
          role: msg.sender === "user" ? "user" : "model",
          parts: [{ text: msg.text }]
        });
      });
    }

    // Append standard user request
    contents.push({
      role: "user",
      parts: [{ text: userMessage }]
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: sysInstruction,
        temperature: 0.7
      }
    });

    res.json({
      reply: response.text || "I'm processing that look right now! What elements would you like to refine?"
    });
  } catch (error: any) {
    console.error("Chatbot Error:", error);
    res.status(500).json({ error: error.message || "Chatbot fell behind" });
  }
});

// Helper: Generates a premium simulated magazine cover layout for fallback try-on
function createFallbackStyleMagazineUrl(userImage: string | null, outfitName: string, gender: string): string {
  // Rather than drawing boring mock data, we create a gorgeous high-fidelity editorial magazine page!
  // If the user provided an image, we can crop/pair it side-by-side with beautiful high-end stylized silhouette vector overlays
  // For standalone testing, if user image is missing, we use a preset stylish silhouette.
  
  // Return the SVG canvas base64 directly so it parses as a beautiful responsive high-fidelity tryon
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 800" width="100%" height="100%">
    <defs>
      <linearGradient id="magazineGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#050C1A" />
        <stop offset="50%" stop-color="#0A1F44" />
        <stop offset="100%" stop-color="#010408" />
      </linearGradient>
      <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#DFBA73" />
        <stop offset="100%" stop-color="#C5A059" />
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.03)" stroke-width="1" />
      </pattern>
      <clipPath id="avatarClip">
        <rect x="50" y="160" width="500" height="480" rx="24" />
      </clipPath>
    </defs>

    <!-- Background -->
    <rect width="600" height="800" fill="url(#magazineGrad)" />
    <rect width="600" height="800" fill="url(#grid)" />

    <!-- Ambient glows -->
    <circle cx="300" cy="400" r="280" fill="#DFBA73" opacity="0.08" filter="blur(60px)" />

    <!-- Magazine Frame Borders -->
    <rect x="20" y="20" width="560" height="760" fill="none" stroke="rgba(223, 186, 115, 0.2)" stroke-width="1" />
    <rect x="25" y="25" width="550" height="750" fill="none" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1" />

    <!-- Magazine Masthead -->
    <text x="300" y="80" font-family="'Montserrat', 'Century Gothic', sans-serif" font-weight="900" font-size="44" fill="url(#accentGrad)" letter-spacing="12" text-anchor="middle">BUDDY</text>
    <text x="300" y="110" font-family="'Inter', sans-serif" font-size="10" fill="#E2E8F0" letter-spacing="6" text-anchor="middle" opacity="0.7">THE AI FASHION LOOKBOOK &bull; STYLE ISSUE</text>

    <!-- Photo container with crop -->
    <g clip-path="url(#avatarClip)">
      <!-- Background of photo frame -->
      <rect x="50" y="160" width="500" height="480" fill="rgba(255,255,255,0.02)" />
      
      ${
        userImage
          ? `<image href="${userImage}" x="50" y="160" width="500" height="480" preserveAspectRatio="xMidYMid slice" opacity="0.85" />`
          : `
            <!-- Sophisticated Silhouette placeholder when no photo -->
            <path d="M 300 240 C 260 240, 240 270, 240 310 C 240 350, 270 380, 300 380 C 330 380, 360 350, 360 310 C 360 270, 340 240, 300 240 Z 
                     M 300 395 C 230 395, 140 430, 140 500 L 140 640 L 460 640 L 460 500 C 460 430, 370 395, 300 395 Z" 
                  fill="rgba(255,255,255,0.08)" />
            <circle cx="300" cy="310" r="12" fill="none" stroke="rgba(223, 186, 115, 0.3)" stroke-width="1" />
            `
      }

      <!-- Editorial Overlay Vignette -->
      <rect x="50" y="160" width="500" height="480" fill="none" stroke="rgba(223,186,115,0.15)" stroke-width="2" />
      <rect x="50" y="440" width="500" height="200" fill="linear-gradient(to top, rgba(5, 12, 26, 0.95), transparent)" />
    </g>

    <!-- Visual Try-on tag / Fashion Badge -->
    <rect x="75" y="185" width="210" height="34" rx="17" fill="rgba(10, 31, 68, 0.85)" stroke="url(#accentGrad)" stroke-width="1.5" />
    <circle cx="95" cy="202" r="6" fill="#DFBA73" />
    <text x="115" y="207" font-family="'Inter', sans-serif" font-weight="600" font-size="11" fill="#FFFFFF" letter-spacing="1">AI VIRTUAL TRY-ON</text>

    <!-- Magazine Cover Texts -->
    <text x="300" y="520" font-family="'Montserrat', sans-serif" font-weight="800" font-size="28" fill="#FFFFFF" text-anchor="middle" letter-spacing="1">${outfitName.toUpperCase()}</text>
    <text x="300" y="555" font-family="'Inter', sans-serif" font-weight="400" font-size="13" fill="#DFBA73" text-anchor="middle" letter-spacing="2">INDIVIDUALLY CRAFTED FOR YOU</text>

    <!-- Sidebar features -->
    <text x="75" y="610" font-family="'Inter', sans-serif" font-weight="700" font-size="11" fill="url(#accentGrad)" letter-spacing="1.5">FASHION NOTE</text>
    <text x="75" y="630" font-family="'Inter', sans-serif" font-size="12" fill="#E2E8F0" opacity="0.9">Designed to enhance posture, utilizing rich</text>
    <text x="75" y="648" font-family="'Inter', sans-serif" font-size="12" fill="#E2E8F0" opacity="0.9">tonal layering &amp; perfect structural symmetry.</text>

    <!-- Signature Brand Label -->
    <line x1="50" y1="690" x2="550" y2="690" stroke="rgba(223, 186, 115, 0.3)" stroke-width="1" />
    <text x="300" y="725" font-family="'Montserrat', sans-serif" font-weight="600" font-size="14" fill="#FFFFFF" letter-spacing="4" text-anchor="middle" opacity="0.8">Y O U R   F A S H I O N   B U D D Y</text>
    <text x="300" y="745" font-family="'Inter', sans-serif" font-size="10" fill="#94A3B8" letter-spacing="1" text-anchor="middle">Powered by Gemini AI Vision &amp; Generative Styling Engine</text>
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

// Highly stylized fallback static data in case of missing keys
function createPremiumMockResponse(gender: string, occasion: string) {
  const isFemale = gender === "female";
  return {
    analysis: {
      skinTone: isFemale ? "Radiant Soft Cool Alabaster" : "Warm Golden Bronze undertone",
      faceShape: isFemale ? "Soft Oval Portrait" : "Sleek Angular Strong Jaw",
      bodyType: isFemale ? "Hourglass Minimal Contour" : "Trapezoid Premium Tailored Silhouette",
      currentStyle: "Modern minimalist casual with comfortable, high-quality contemporary layers.",
      compatibility: "Excellent alignment with modern European smart casual minimalism and structural styles.",
      seasonalPalette: isFemale ? "True Winter Palette with high-contrast pastels and deep pigments" : "Deep Autumn Palette featuring rich warm tones, cream, and olive layering",
      matchingPossibilities: "Superb styling versatility. Highlight clean shoulder lines paired with dark structural layers."
    },
    recommendedOutfits: [
      {
        name: isFemale ? "Milanese Cafe Silhouette" : "Sartorial Bomber Sophisticate",
        occasion: occasion,
        category: "smart casual",
        description: isFemale 
          ? "A premium mock neck camel sweater paired with high-waisted charcoal trousers and an unbuttoned cream trench coat. Completed with beige pointed-toe heels."
          : "An ultra-chic matte black suede bomber jacket, layered over a premium textured oatmeal crewneck t-shirt. Complemented by charcoal grey slim-fit tech-knit trousers and pristine white minimalist leather sneakers.",
        whySuits: "Creates a commanding visual vertical line that flatters your body shape. The camel/oatmeal shades perfectly enrich your skin undertone.",
        accessories: [
          isFemale ? "Saffiano structured leather tote" : "Black chrome chronograph wrist watch",
          "Minimalist 18k gold layered neckpiece",
          isFemale ? "Tortoiseshell cat-eye sunglasses" : "Matte acetate rectangular framed spectacles"
        ],
        confidenceScore: 98,
        searchKeyword: isFemale ? "beige double breasted trench coat structured camel sweater" : "matte black suede bomber jacket grey slim trousers"
      },
      {
        name: isFemale ? "Capri Weekend Linen" : "Capri Yacht Linen Classic",
        occasion: occasion,
        category: "casual",
        description: isFemale
          ? "A tailored white organic linen button-up shirt paired with soft beige relaxed wide-leg trousers. Finished with tan leather slides and a vintage straw hat."
          : "A crisp white Italian linen half-sleeve shirt worn open over a charcoal cotton vest, paired with slim-cut beige cotton chinos and tan leather loafers.",
        whySuits: "Emitted breezy, sophisticated resort luxury. Chinos balance your proportions, while cream/white makes your skin undertone pop.",
        accessories: ["Lightweight canvas webbing belt", "Woven brown leather bracelet", "Gold accented aviator shade specs"],
        confidenceScore: 94,
        searchKeyword: isFemale ? "premium off white linen relaxed shirt trousers" : "white linen button down shirt beige chino pants"
      },
      {
        name: isFemale ? "Soho Streetwear Aesthetic" : "Soho Utility Monochromatic",
        occasion: occasion,
        category: "streetwear",
        description: isFemale
          ? "A cropped heavyweight slate hoodie layered under a structured olive green utility crop jacket. Paired with wide-leg beige cargo denims and chunky cream sneakers."
          : "An oversized sage green utility overshirt, a heavyweight drop-shoulder black basic t-shirt, utility black combat cargo pants, and high-top custom trainers.",
        whySuits: "Leverages relaxed structural tailoring to build streetwear presence comfortably while keeping active luxury lines clean.",
        accessories: ["Ripstop water-resistant crossbody pouch", "Brushed metal industrial chain", "Knit premium beanie"],
        confidenceScore: 91,
        searchKeyword: isFemale ? "olive utility crop jacket crop oversized hoodie cargo" : "sage green utility overshirt black cargo joggers"
      },
      {
        name: isFemale ? "Monaco Minimal Luxury" : "Bespoke Royal Atelier",
        occasion: occasion,
        category: "minimal-luxury",
        description: isFemale
          ? "A custom tailored fine wool double-breasted navy blazer, draped over a silk ivory blouse. Paired with matching navy luxury cropped cigarette pants and premium gold jewelry."
          : "A bespoke navy blue double-breasted woolen blazer, charcoal merino wool micro-crewnock, dark navy tailored trousers, and hand-finished premium dark brown leather monk strap shoes.",
        whySuits: "The absolute pinnacle of luxury style. Deep navy and cool charcoal merge flawlessly with your palette, establishing a high-end, powerful presence.",
        accessories: ["Atelier croco leather classic folder strap", "Polished silver cuff links", "Premium cashmere pocket square"],
        confidenceScore: 99,
        searchKeyword: isFemale ? "navy tailored double breasted blazer ivory silk blouse" : "double breasted navy luxury blazer dark trouser"
      }
    ],
    palettes: [
      {
        name: "Classic Cosmic Atelier",
        swatches: ["#0A1F44", "#111827", "#F3F4F6", "#DFBA73"],
        description: "A supreme contrast rule pairing classic deep navy, deep off-black, modern clean bone white, and a strike of luxury gold highlighter.",
        matchingAccessories: ["Gold signet rim", "Brushed navy leather folder strap"]
      },
      {
        name: "Earth-Born Minimalist",
        swatches: ["#2d3a24", "#d0c3ab", "#4a3c31", "#e0dacb"],
        description: "Muted sage, sand beige, deep warm espresso brown, and clean slate grey. Perfect for smart casual or relaxed, quiet luxury drape profiles.",
        matchingAccessories: ["Espresso brown suede belt", "Beige knit scarf"]
      },
      {
        name: "Sleek Monochrome High-Key",
        swatches: ["#1F2937", "#6B7280", "#E5E7EB", "#FFFFFF"],
        description: "A modern urban spectrum of charcoal, cool grey, bright mist, and pure optical white. Exceptionally clean and suitable for professional interviews and office wear.",
        matchingAccessories: ["Anodized matte-black smartwatch", "Silver minimalist tie bar"]
      }
    ]
  };
}

// Vite and static build routing
async function initServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve HTML
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[My Buddy Backend] Listening on http://localhost:${PORT}`);
  });
}

initServer().catch((err) => {
  console.error("Express startup failed:", err);
});

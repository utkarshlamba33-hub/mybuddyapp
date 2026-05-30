export interface StyleAnalysis {
  skinTone: string;
  faceShape: string;
  bodyType: string;
  currentStyle: string;
  compatibility: string;
  seasonalPalette: string;
  matchingPossibilities: string;
}

export interface Outfit {
  id: string;
  name: string;
  occasion: string;
  category: 'casual' | 'streetwear' | 'smart casual' | 'office' | 'party' | 'date-night' | 'wedding' | 'minimal-luxury' | 'summer' | 'winter' | 'college';
  description: string;
  whySuits: string;
  accessories: string[];
  confidenceScore: number;
  searchKeyword: string;
}

export interface ColorPalette {
  name: string;
  swatches: string[]; // hex codes
  description: string;
  matchingAccessories: string[];
}

export interface ShoppingItem {
  id: string;
  name: string;
  brand: string;
  price: string;
  store: 'Myntra' | 'Ajio';
  searchQuery: string;
  category: string;
}

export interface TryOnResult {
  id: string;
  outfitId: string;
  prompt: string;
  resultImage: string; // base64 or generated url
  date: string;
}

export interface UserSession {
  gender: 'male' | 'female' | 'unisex';
  name: string;
  stylePreferences: string[];
  analysis: StyleAnalysis | null;
  outfits: Outfit[];
  palettes: ColorPalette[];
  savedOutfits: Outfit[];
  savedPalettes: ColorPalette[];
  wishlistItems: ShoppingItem[];
  chatHistory: ChatMessage[];
  tryOnGallery: TryOnResult[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'buddy';
  text: string;
  timestamp: string;
}

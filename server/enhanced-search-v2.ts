import { Product } from "@shared/schema";

export interface SearchQuery {
  productType?: string;
  specifications?: { [key: string]: string };
  priceMax?: number;
  priceMin?: number;
  features?: string[];
  rating?: number;
  brand?: string;
  category?: string;
}

export interface ProductMatch {
  product: Product;
  score: number;
  matchReasons: string[];
}

export class EnhancedSearchEngineV2 {
  private products: Product[];

  constructor(products: Product[]) {
    this.products = products;
  }

  search(query: string): Product[] {
    const parsedQuery = this.parseQuery(query);
    const matches = this.products.map(product => this.scoreProduct(product, parsedQuery));
    
    // Apply strict category filtering if category is detected
    let validMatches = matches;
    
    if (parsedQuery.category) {
      validMatches = matches.filter(match => 
        this.isStrictlySameCategory(match.product, parsedQuery.category!)
      );
      
      if (validMatches.length === 0) {
        validMatches = matches.filter(match => match.score >= 0);
      }
    } else {
      validMatches = matches.filter(match => match.score >= -5);
    }
    
    // Sort by score descending to suggest best products first
    validMatches.sort((a, b) => b.score - a.score);
    
    return validMatches.map(match => match.product);
  }

  searchWithRecommendations(query: string): {
    results: Product[];
    similarBudget: Product[];
    betterOptions: Product[];
    valuePicks: Product[];
  } {
    const parsedQuery = this.parseQuery(query);
    const allMatches = this.products.map(product => this.scoreProduct(product, parsedQuery));
    
    // Main results with strict category filtering
    let validMatches = allMatches;
    
    if (parsedQuery.category) {
      const categoryMatches = allMatches.filter(match => 
        this.isStrictlySameCategory(match.product, parsedQuery.category!)
      );
      
      if (categoryMatches.length > 0) {
        validMatches = categoryMatches;
      } else {
        validMatches = [];
      }
    } else {
      validMatches = allMatches.filter(match => match.score >= -10);
    }
    
    validMatches.sort((a, b) => b.score - a.score);
    const results = validMatches.map(match => match.product);
    
    // Generate smart recommendations
    let similarBudget: Product[] = [];
    let betterOptions: Product[] = [];
    let valuePicks: Product[] = [];
    
    if (parsedQuery.category && parsedQuery.priceMax) {
      const budget = parsedQuery.priceMax;
      const categoryProducts = this.getCategoryProducts(parsedQuery.category);
      
      // Similar budget: ±15% of budget (same category only)
      similarBudget = categoryProducts
        .filter(p => p.price >= budget * 0.85 && p.price <= budget * 1.15)
        .filter(p => this.isStrictlySameCategory(p, parsedQuery.category!))
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3);
      
      // Better options: 15-40% higher price (premium upgrades)
      betterOptions = categoryProducts
        .filter(p => p.price > budget * 1.15 && p.price <= budget * 1.4)
        .filter(p => this.isStrictlySameCategory(p, parsedQuery.category!))
        .filter(p => (p.rating || 0) >= 4.0)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3);
      
      // Value picks: Below budget with high ratings
      valuePicks = categoryProducts
        .filter(p => p.price < budget * 0.85)
        .filter(p => this.isStrictlySameCategory(p, parsedQuery.category!))
        .filter(p => (p.rating || 0) >= 4.0)
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 3);
    }
    
    return {
      results,
      similarBudget,
      betterOptions,
      valuePicks
    };
  }

  private getCategoryProducts(category: string): Product[] {
    const categoryMap: { [key: string]: number } = {
      'washing machine': 4,
      'ac': 1,
      'air conditioner': 1,
      'refrigerator': 2,
      'fridge': 2,
      'tv': 3,
      'television': 3,
      'microwave': 5,
      'oven': 5,
      'smartphone': 6,
      'phone': 6,
      'laptop': 7
    };
    
    const categoryId = categoryMap[category.toLowerCase()];
    if (!categoryId) return [];
    
    return this.products.filter(p => p.categoryId === categoryId);
  }

  private isStrictlySameCategory(product: Product, category: string): boolean {
    const categoryMap: { [key: string]: number } = {
      'washing machine': 4,
      'ac': 1,
      'air conditioner': 1,
      'refrigerator': 32,
      'fridge': 32,
      'freezer': 32,
      'tv': 3,
      'television': 3,
      'microwave': 5,
      'oven': 5,
      'smartphone': 6,
      'phone': 6,
      'laptop': 7
    };

    const expectedCategoryId = categoryMap[category.toLowerCase()];
    if (!expectedCategoryId) return false;

    return product.categoryId === expectedCategoryId;
  }

  private extractBrand(productName: string): string {
    const brands = ['samsung', 'lg', 'walton', 'vision', 'minister', 'daikin', 'sony', 'hitachi', 'midea', 'xiaomi'];
    const lowerName = productName.toLowerCase();
    return brands.find(brand => lowerName.includes(brand)) || '';
  }

  private isPremiumBrand(productName: string): boolean {
    const premiumBrands = ['samsung', 'lg', 'daikin', 'sony', 'hitachi', 'apple', 'xiaomi'];
    const name = productName.toLowerCase();
    return premiumBrands.some(brand => name.includes(brand));
  }

  private parseQuery(query: string): SearchQuery {
    const lowercaseQuery = query.toLowerCase();
    const result: SearchQuery = {};

    // Brand detection
    const brands = ['samsung', 'lg', 'walton', 'vision', 'minister', 'daikin', 'sony', 'hitachi', 'midea', 'xiaomi'];
    result.brand = brands.find(brand => lowercaseQuery.includes(brand));

    // Category detection with extensive keywords
    const categoryKeywords = {
      'washing machine': [
        'washing machine', 'washer', 'washing', 'laundry', 'front load', 'top load', 
        'automatic', 'semi automatic', 'fully automatic', 'wash', 'spin dry'
      ],
      'ac': [
        'air conditioner', 'ac', 'split ac', 'window ac', 'inverter ac', 'cooling', 
        'air conditioning', 'tonnage', 'ton', 'btu', 'split', 'window', 'inverter',
        'cassette ac', 'portable ac', 'ducted ac'
      ],
      'refrigerator': [
        'refrigerator', 'fridge', 'freezer', 'double door', 'single door', 
        'side by side', 'bottom freezer', 'top freezer', 'frost free', 'direct cool',
        'smart fridge', 'mini fridge', 'compact fridge'
      ],
      'smartphone': [
        'smartphone', 'phone', 'mobile', 'cell phone', 'android', 'ios', 'iphone',
        'galaxy', 'redmi', 'xiaomi', 'oppo', 'vivo', 'realme', 'oneplus', 'pixel',
        'flagship', 'budget phone', 'gaming phone'
      ],
      'microwave': [
        'microwave', 'oven', 'microwave oven', 'convection', 'grill', 'solo',
        'combination', 'countertop', 'built in', 'compact microwave'
      ],
      'tv': [
        'tv', 'television', 'smart tv', 'led tv', 'oled', 'qled', 'lcd', 
        'ultra hd', '4k', '8k', 'hdr', 'curved tv', 'flat screen', 'display',
        'monitor tv', 'streaming tv', 'android tv'
      ],
      'laptop': [
        'laptop', 'notebook', 'ultrabook', 'gaming laptop', 'business laptop',
        'macbook', 'chromebook', 'convertible', '2-in-1', 'workstation'
      ]
    };

    // Category detection with exact word matching
    const words = lowercaseQuery.split(/\s+/);
    
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      for (const keyword of keywords) {
        if (words.includes(keyword)) {
          // Special handling for AC to avoid false positives
          if (category === 'ac' && keyword === 'ac' && words.includes('machine')) {
            continue;
          }
          result.category = category;
          break;
        }
      }
      if (result.category) break;
    }
    
    // Fallback to substring matching if no exact word match
    if (!result.category) {
      for (const [category, keywords] of Object.entries(categoryKeywords)) {
        for (const keyword of keywords) {
          if (lowercaseQuery.includes(keyword)) {
            if (category === 'ac' && keyword === 'ac' && lowercaseQuery.includes('machine')) {
              continue;
            }
            if (category === 'tv' && keyword === 'tv') {
              const tvIndex = lowercaseQuery.indexOf('tv');
              const beforeChar = tvIndex > 0 ? lowercaseQuery[tvIndex - 1] : ' ';
              const afterChar = tvIndex < lowercaseQuery.length - 2 ? lowercaseQuery[tvIndex + 2] : ' ';
              if (/[a-z0-9]/.test(beforeChar) || /[a-z0-9]/.test(afterChar)) {
                continue;
              }
            }
            result.category = category;
            break;
          }
        }
        if (result.category) break;
      }
    }

    // Price range detection
    const priceMatch = query.match(/(\d+(?:,\d+)*)/g);
    if (priceMatch) {
      const prices = priceMatch.map(p => parseInt(p.replace(/,/g, '')));
      if (prices.length >= 1) {
        result.priceMax = Math.max(...prices);
      }
    }

    // Budget keywords
    if (lowercaseQuery.includes('under') || lowercaseQuery.includes('below') || lowercaseQuery.includes('budget')) {
      const budgetMatch = query.match(/(?:under|below|budget)\s*(?:৳|rs\.?|taka)?\s*(\d+(?:,\d+)*)/i);
      if (budgetMatch) {
        result.priceMax = parseInt(budgetMatch[1].replace(/,/g, ''));
      }
    }

    return result;
  }

  private scoreProduct(product: Product, query: SearchQuery): ProductMatch {
    let score = 0;
    const matchReasons: string[] = [];
    const productText = `${product.name} ${product.description || ''}`.toLowerCase();
    const productName = product.name.toLowerCase();
    const productBrand = this.extractBrand(product.name);

    // Brand matching (40% weight)
    if (query.brand) {
      if (productBrand === query.brand) {
        score += 40;
        matchReasons.push(`Brand match: ${query.brand}`);
      } else {
        score -= 20;
      }
    }

    // Category matching (40% weight) - prioritize actual categoryId matches
    if (query.category) {
      const categoryMap: { [key: string]: number } = {
        'washing machine': 4,
        'ac': 1,
        'air conditioner': 1,
        'refrigerator': 2,
        'fridge': 2,
        'tv': 3,
        'television': 3,
        'microwave': 5,
        'oven': 5,
        'smartphone': 6,
        'phone': 6,
        'laptop': 7
      };
      
      const expectedCategoryId = categoryMap[query.category.toLowerCase()];
      if (expectedCategoryId && product.categoryId === expectedCategoryId) {
        score += 50; // Higher score for exact category match
        matchReasons.push(`Exact category match: ${query.category}`);
      } else {
        score -= 25; // Penalty for wrong category to prevent contamination
      }
    }

    // Perfect match bonus
    if (query.brand && query.category) {
      const brandMatch = productBrand === query.brand;
      const categoryMatch = this.isStrictlySameCategory(product, query.category);
      if (brandMatch && categoryMatch) {
        score += 30;
        matchReasons.push(`Perfect match: ${query.brand} ${query.category}`);
      }
    }

    // Price compliance (20% weight)
    if (query.priceMax) {
      if (product.price <= query.priceMax) {
        const budgetUsage = product.price / query.priceMax;
        if (budgetUsage <= 0.7) {
          score += 20; // Excellent value
        } else if (budgetUsage <= 0.9) {
          score += 15; // Good value
        } else {
          score += 10; // Within budget
        }
        matchReasons.push(`Within budget: ₹${product.price} <= ₹${query.priceMax}`);
      } else {
        score -= 40; // Major penalty for exceeding budget
      }
    }

    // Rating and quality boost (enhanced for better suggestions)
    const productRating = product.rating || 0;
    
    if (productRating >= 4.5) {
      score += 25; // Excellent rating bonus
      matchReasons.push(`Excellent rating: ${productRating} stars`);
    } else if (productRating >= 4.0) {
      score += 15; // Good rating bonus
      matchReasons.push(`Good rating: ${productRating} stars`);
    } else if (productRating >= 3.5) {
      score += 8; // Decent rating bonus
    } else if (productRating < 3.0 && productRating > 0) {
      score -= 10; // Penalty for low ratings
    }
    
    // Premium brand bonus for better suggestions
    if (this.isPremiumBrand(product.name)) {
      score += 12;
      matchReasons.push(`Premium brand`);
    }

    // Stock availability bonus
    if (product.inStock) {
      score += 5;
      matchReasons.push(`In stock`);
    } else {
      score -= 15; // Penalty for out of stock
    }

    // Featured product bonus
    if (product.isFeatured) {
      score += 8;
      matchReasons.push(`Featured product`);
    }

    // Sale product bonus for value
    if (product.isSale) {
      score += 6;
      matchReasons.push(`On sale`);
    }

    return {
      product,
      score,
      matchReasons
    };
  }
}
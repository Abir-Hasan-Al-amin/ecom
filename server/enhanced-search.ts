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

export class EnhancedSearchEngine {
  private products: Product[];

  constructor(products: Product[]) {
    this.products = products;
  }

  search(query: string): Product[] {
    const parsedQuery = this.parseQuery(query);
    const matches = this.products.map(product => this.scoreProduct(product, parsedQuery));
    
    // Apply strict category filtering FIRST if category is detected
    let validMatches = matches;
    
    if (parsedQuery.category) {
      // STRICTLY filter by category - only show products from the same category
      validMatches = matches.filter(match => 
        this.isStrictlySameCategory(match.product, parsedQuery.category!)
      );
      
      // If no category matches found, still filter by reasonable score
      if (validMatches.length === 0) {
        validMatches = matches.filter(match => match.score >= 0);
      }
    } else {
      // If no specific category, filter by score
      validMatches = matches.filter(match => match.score >= -5);
    }
    
    // Sort by score descending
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
    
    // Main results - Apply same strict category filtering as main search
    let validMatches = allMatches;
    
    if (parsedQuery.category) {
      // STRICTLY filter by category - only show products from the same category
      const categoryMatches = allMatches.filter(match => 
        this.isStrictlySameCategory(match.product, parsedQuery.category!)
      );
      
      // ALWAYS use strict category filtering - no fallback to other categories
      if (categoryMatches.length > 0) {
        validMatches = categoryMatches;
      } else {
        // If no category matches, return empty results rather than wrong category
        validMatches = [];
      }
    } else {
      // If no specific category, filter by score
      validMatches = allMatches.filter(match => match.score >= -10);
    }
    
    validMatches.sort((a, b) => b.score - a.score);
    const results = validMatches.map(match => match.product);
    
    // Generate smart recommendations for all product categories
    let similarBudget: Product[] = [];
    let betterOptions: Product[] = [];
    let valuePicks: Product[] = [];
    
    if (parsedQuery.category && parsedQuery.priceMax) {
      const budget = parsedQuery.priceMax;
      const categoryProducts = this.getCategoryProducts(parsedQuery.category);
      
      // Similar budget: ±15% of budget (ONLY same category)
      similarBudget = categoryProducts
        .filter(p => p.price >= budget * 0.85 && p.price <= budget * 1.15)
        .filter(p => this.isStrictlySameCategory(p, parsedQuery.category))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);
      
      // Better options: 15-40% above budget but higher rating/premium brands (ONLY same category)
      betterOptions = categoryProducts
        .filter(p => p.price > budget * 1.15 && p.price <= budget * 1.4)
        .filter(p => this.isStrictlySameCategory(p, parsedQuery.category))
        .filter(p => p.rating >= 4.5 || this.isPremiumBrand(p.name))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);
      
      // Value picks: Under budget but high rating (ONLY same category)
      valuePicks = categoryProducts
        .filter(p => p.price < budget * 0.85 && p.rating >= 4.3)
        .filter(p => this.isStrictlySameCategory(p, parsedQuery.category))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 3);
    }
    
    return {
      results: results.slice(0, 20),
      similarBudget,
      betterOptions,
      valuePicks
    };
  }

  private getCategoryProducts(category: string): Product[] {
    return this.products.filter(p => {
      return this.isStrictlySameCategory(p, category);
    });
  }

  private isStrictlySameCategory(product: Product, category: string): boolean {
    // Map category names to actual category IDs to avoid false positives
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

    const expectedCategoryId = categoryMap[category.toLowerCase()];
    if (!expectedCategoryId) return false;

    // Return true only if product's actual categoryId matches expected category
    return product.categoryId === expectedCategoryId;
  }

  private matchesCategory(productText: string, productName: string, category: string): boolean {
    // Use categoryId-based matching for accuracy instead of keyword matching
    // This prevents false positives like AC products with "TV" in model numbers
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

    // Find the product by name and check its actual categoryId
    const product = this.products.find(p => p.name === productName);
    if (!product) return false;

    return product.categoryId === expectedCategoryId;
  }

  private extractBrand(productName: string): string {
    const name = productName.toLowerCase();
    const brands = ['samsung', 'lg', 'walton', 'vision', 'minister', 'daikin', 'sony', 'hitachi', 'midea', 'xiaomi', 'apple'];
    
    for (const brand of brands) {
      if (name.includes(brand)) {
        return brand;
      }
    }
    
    return '';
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

    // Comprehensive category detection with extensive keyword mapping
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

    // Enhanced category detection with exact word matching for better accuracy
    const words = lowercaseQuery.split(/\s+/);
    
    // Check for exact word matches first (highest priority)
    for (const [category, keywords] of Object.entries(categoryKeywords)) {
      for (const keyword of keywords) {
        // Check for exact word match
        if (words.includes(keyword)) {
          // Special handling for AC to avoid false positives
          if (category === 'ac' && keyword === 'ac' && words.includes('machine')) {
            continue; // Skip if it's "washing machine" containing "ac"
          }
          result.category = category;
          break;
        }
      }
      if (result.category) break;
    }
    
    // If no exact word match, fall back to substring matching with exclusions
    if (!result.category) {
      for (const [category, keywords] of Object.entries(categoryKeywords)) {
        for (const keyword of keywords) {
          if (lowercaseQuery.includes(keyword)) {
            // Special handling for AC to avoid false positives
            if (category === 'ac' && keyword === 'ac' && lowercaseQuery.includes('machine')) {
              continue; // Skip if it's "washing machine" containing "ac"
            }
            // Special handling for TV - only match if it's not part of a model number
            if (category === 'tv' && keyword === 'tv') {
              // Don't match TV if it's surrounded by letters/numbers (like in "FTKM50TV16U")
              const tvIndex = lowercaseQuery.indexOf('tv');
              const beforeChar = tvIndex > 0 ? lowercaseQuery[tvIndex - 1] : ' ';
              const afterChar = tvIndex + 2 < lowercaseQuery.length ? lowercaseQuery[tvIndex + 2] : ' ';
              
              if (/[a-z0-9]/.test(beforeChar) || /[a-z0-9]/.test(afterChar)) {
                continue; // Skip if TV is part of a model number
              }
            }
            result.category = category;
            break;
          }
        }
        if (result.category) break;
      }
    }

    // Price detection
    const priceMatches = query.match(/under\s+(\d+(?:,\d+)*(?:k|bdt)?)/i) || 
                        query.match(/below\s+(\d+(?:,\d+)*(?:k|bdt)?)/i);
    
    if (priceMatches) {
      let priceStr = priceMatches[1].replace(/,/g, '').toLowerCase();
      if (priceStr.includes('k')) {
        result.priceMax = parseInt(priceStr.replace('k', '')) * 1000;
      } else {
        result.priceMax = parseInt(priceStr.replace(/bdt/g, ''));
      }
    }

    // Specifications
    result.specifications = {};
    const tonMatch = query.match(/(\d+(?:\.\d+)?)\s*ton/i);
    if (tonMatch) {
      result.specifications.capacity = `${tonMatch[1]} ton`;
    }

    if (lowercaseQuery.includes('inverter')) {
      result.specifications.type = 'inverter';
    }

    // Features
    result.features = [];
    if (lowercaseQuery.includes('smart')) {
      result.features.push('smart');
    }
    if (lowercaseQuery.includes('high rating') || lowercaseQuery.includes('best rating')) {
      result.rating = 4.5;
    }

    return result;
  }

  private scoreProduct(product: Product, query: SearchQuery): ProductMatch {
    let score = 0;
    const matchReasons: string[] = [];
    const productName = product.name.toLowerCase();
    const productDescription = (product.description || '').toLowerCase();
    const productText = `${productName} ${productDescription}`;

    // Extract product brand
    const productBrand = this.extractBrand(product.name);

    // Brand matching (40% weight)
    if (query.brand) {
      if (productBrand === query.brand) {
        score += 40;
        matchReasons.push(`Brand match: ${query.brand}`);
      } else {
        score -= 10; // Light penalty for wrong brand to allow some results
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
      } else if (this.matchesCategory(productText, productName, query.category)) {
        score += 15; // Lower score for keyword-only match
        matchReasons.push(`Keyword match: ${query.category}`);
      } else {
        score -= 20; // Penalty for wrong category to prevent contamination
      }
    }

    // Perfect match bonus
    if (query.brand && query.category) {
      const brandMatch = productBrand === query.brand;
      const categoryMatch = this.matchesCategory(productText, productName, query.category);
      if (brandMatch && categoryMatch) {
        score += 30; // Big bonus for perfect brand+category match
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

    // Specifications matching (15% weight)
    if (query.specifications) {
      Object.entries(query.specifications).forEach(([key, value]) => {
        if (productText.includes(value.toLowerCase())) {
          score += 15;
          matchReasons.push(`Spec match: ${value}`);
        }
      });
    }

    // Rating and quality boost (enhanced weight for better suggestions)
    const productRating = product.rating || 0;
    
    // Always boost high-rated products regardless of query rating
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
    
    // Additional query rating filter
    if (query.rating && productRating >= query.rating) {
      score += 10;
      matchReasons.push(`High rating: ${product.rating}`);
    }

    // Premium brand bonus for better suggestions
    if (this.isPremiumBrand(productName)) {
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

    // Brand quality bonus
    const premiumBrands = ['samsung', 'lg', 'daikin', 'sony', 'hitachi'];
    if (premiumBrands.includes(productBrand)) {
      score += 5;
      matchReasons.push('Premium brand');
    }

    // Rating bonus
    if (product.rating >= 4.5) {
      score += 5;
      matchReasons.push('Excellent rating');
    }

    // Features matching (5% weight)
    if (query.features) {
      query.features.forEach(feature => {
        if (productText.includes(feature.toLowerCase())) {
          score += 5;
          matchReasons.push(`Feature: ${feature}`);
        }
      });
    }

    return {
      product,
      score: Math.max(0, score),
      matchReasons
    };
  }



  private matchesCategory(productText: string, productName: string, category: string): boolean {
    const lowerProductName = productName.toLowerCase();
    const lowerProductText = productText.toLowerCase();
    
    // Use the same comprehensive keyword system as isStrictlySameCategory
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

    const normalizedCategory = category.toLowerCase();
    
    // Map alternative category names to primary names
    const categoryMappings = {
      'fridge': 'refrigerator',
      'television': 'tv',
      'washer': 'washing machine',
      'washing': 'washing machine',
      'air conditioner': 'ac',
      'phone': 'smartphone',
      'notebook': 'laptop'
    };
    
    const primaryCategory = categoryMappings[normalizedCategory] || normalizedCategory;
    const keywords = categoryKeywords[primaryCategory];
    
    if (!keywords) {
      return lowerProductText.includes(category);
    }
    
    // Check if product matches any keyword for this category
    return keywords.some(keyword => {
      // Special handling for AC to avoid false positives
      if (primaryCategory === 'ac' && keyword === 'ac' && lowerProductText.includes('machine')) {
        return false;
      }
      return lowerProductText.includes(keyword);
    });
  }
}
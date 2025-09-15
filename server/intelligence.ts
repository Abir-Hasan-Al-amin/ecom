import OpenAI from "openai";
import { Product } from "@shared/schema";

// Initialize OpenAI client - will be undefined if no API key is provided
const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

export interface SearchQuery {
  productType?: string;
  specifications?: { [key: string]: string };
  priceMax?: number;
  priceMin?: number;
  features?: string[];
  rating?: number;
}

export interface ProductRecommendation {
  similar: Product[];
  upgrade: Product[];
  valuePick: Product[];
}

export async function parseNaturalLanguageQuery(query: string): Promise<SearchQuery> {
  // Fallback parsing without OpenAI
  if (!openai) {
    return parseQueryFallback(query);
  }

  try {
    // the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        {
          role: "system",
          content: `You are a product search query parser. Extract structured data from natural language queries about electronics/tech products.
          
          Extract and return JSON with these fields:
          - productType: main product category (e.g., "AC", "smartphone", "laptop")
          - specifications: object with key-value specs (e.g., {"capacity": "1.5 ton", "type": "inverter"})
          - priceMax: maximum price in BDT (extract from "under X", "below X", etc.)
          - priceMin: minimum price in BDT
          - features: array of desired features
          - rating: minimum rating if mentioned
          
          Examples:
          "1.5 ton AC under 50,000 BDT" → {"productType": "AC", "specifications": {"capacity": "1.5 ton"}, "priceMax": 50000}
          "Quiet inverter AC under 45k BDT with 5-star rating" → {"productType": "AC", "specifications": {"type": "inverter"}, "priceMax": 45000, "features": ["quiet"], "rating": 5}`
        },
        {
          role: "user",
          content: query
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.1
    });

    const parsed = JSON.parse(response.choices[0].message.content || "{}");
    return parsed as SearchQuery;
  } catch (error) {
    console.error("OpenAI parsing error:", error);
    return parseQueryFallback(query);
  }
}

function parseQueryFallback(query: string): SearchQuery {
  const lowercaseQuery = query.toLowerCase();
  const result: SearchQuery = {};

  // Enhanced brand detection - check for specific brand names first
  const brands = ['samsung', 'lg', 'walton', 'vision', 'minister', 'daikin', 'sony', 'hitachi', 'midea'];
  const foundBrand = brands.find(brand => lowercaseQuery.includes(brand));
  
  // Extract product category alongside brand (order matters - check specific terms first)
  let productCategory = '';
  if (lowercaseQuery.includes('washing machine') || lowercaseQuery.includes('washer')) {
    productCategory = 'washing machine';
  } else if (lowercaseQuery.includes('air conditioner')) {
    productCategory = 'AC';
  } else if (lowercaseQuery.includes('refrigerator') || lowercaseQuery.includes('fridge')) {
    productCategory = 'refrigerator';
  } else if (lowercaseQuery.includes('smartphone') || lowercaseQuery.includes('phone')) {
    productCategory = 'smartphone';
  } else if (lowercaseQuery.includes('microwave')) {
    productCategory = 'microwave';
  } else if (lowercaseQuery.includes('tv') || lowercaseQuery.includes('television')) {
    productCategory = 'TV';
  } else if (/\bac\b/.test(lowercaseQuery) && !lowercaseQuery.includes('machine')) {
    productCategory = 'AC';
  }
  
  // Set product type based on brand + category combination
  if (foundBrand && productCategory) {
    result.productType = `${foundBrand} ${productCategory}`;
  } else if (foundBrand) {
    result.productType = foundBrand;
  } else if (productCategory) {
    result.productType = productCategory;
  }

  // Extract price constraints
  const priceMatches = query.match(/under\s+(\d+(?:,\d+)*(?:k|bdt)?)/i) || 
                      query.match(/below\s+(\d+(?:,\d+)*(?:k|bdt)?)/i) ||
                      query.match(/(\d+(?:,\d+)*(?:k|bdt)?)\s+or\s+less/i);
  
  if (priceMatches) {
    let priceStr = priceMatches[1].replace(/,/g, '').toLowerCase();
    if (priceStr.includes('k')) {
      result.priceMax = parseInt(priceStr.replace('k', '')) * 1000;
    } else {
      result.priceMax = parseInt(priceStr.replace(/bdt/g, ''));
    }
  }

  // Extract specifications
  result.specifications = {};
  const tonMatch = query.match(/(\d+(?:\.\d+)?)\s*ton/i);
  if (tonMatch) {
    result.specifications.capacity = `${tonMatch[1]} ton`;
  }

  if (lowercaseQuery.includes('inverter')) {
    result.specifications.type = 'inverter';
  }

  // Extract features
  result.features = [];
  if (lowercaseQuery.includes('quiet') || lowercaseQuery.includes('silent')) {
    result.features.push('quiet');
  }
  if (lowercaseQuery.includes('wifi') || lowercaseQuery.includes('wi-fi')) {
    result.features.push('wifi');
  }
  if (lowercaseQuery.includes('smart')) {
    result.features.push('smart');
  }

  // Extract rating
  const ratingMatch = query.match(/(\d+)[-\s]*star/i);
  if (ratingMatch) {
    result.rating = parseInt(ratingMatch[1]);
  }

  return result;
}

export function rankProducts(products: Product[], searchQuery: SearchQuery): Product[] {
  return products
    .map(product => ({
      product,
      score: calculateRelevanceScore(product, searchQuery)
    }))
    .sort((a, b) => b.score - a.score)
    .map(item => item.product);
}

function extractBrandFromProduct(productName: string): string {
  const name = productName.toLowerCase();
  const brands = ['samsung', 'lg', 'walton', 'vision', 'minister', 'daikin', 'sony', 'hitachi', 'midea', 'xiaomi'];
  
  for (const brand of brands) {
    if (name.includes(brand)) {
      return brand;
    }
  }
  
  // Fallback to first word
  return productName.split(' ')[0].toLowerCase();
}

function checkProductCategory(productText: string, productName: string, category: string): boolean {
  switch(category.toLowerCase()) {
    case 'refrigerator':
    case 'fridge':
      return productText.includes('refrigerator') || productText.includes('fridge');
    
    case 'ac':
    case 'air conditioner':
      return productText.includes('ac') || 
             productText.includes('air conditioner') || 
             productName.includes('ton') ||
             productText.includes('inverter') ||
             productText.includes('split');
    
    case 'tv':
    case 'television':
      return productText.includes('tv') || 
             productText.includes('television') || 
             productText.includes('smart tv');
    
    case 'washing machine':
    case 'washer':
      return productText.includes('washing machine') || 
             productText.includes('washer');
    
    case 'microwave':
      return productText.includes('microwave');
    
    case 'smartphone':
    case 'phone':
      return productText.includes('smartphone') || 
             productText.includes('phone') ||
             productText.includes('redmi') ||
             productText.includes('iphone');
    
    default:
      return productText.includes(category);
  }
}

function calculateRelevanceScore(product: Product, query: SearchQuery): number {
  let score = 0;
  const productName = product.name.toLowerCase();
  const productDescription = (product.description || '').toLowerCase();
  const productText = `${productName} ${productDescription}`;

  // Enhanced brand extraction - handle different naming patterns
  const productBrand = extractBrandFromProduct(product.name);
  const queryLower = (query.productType || '').toLowerCase();

  // Enhanced Product type and brand match (50% weight - most critical)
  if (query.productType) {
    const queryType = queryLower;
    
    // Handle brand + category combinations (e.g., "samsung refrigerator")
    if (queryType.includes(' ')) {
      const parts = queryType.split(' ');
      const queryBrand = parts[0];
      const queryCategory = parts.slice(1).join(' ');
      
      // Enhanced category detection
      const hasCategory = checkProductCategory(productText, productName, queryCategory);
      const brandMatch = productBrand === queryBrand;
      
      if (brandMatch && hasCategory) {
        score += 70; // Perfect match: exact brand + category
      }
      else if (brandMatch && !hasCategory) {
        score -= 40; // Brand match but wrong category - strong penalty
      }
      else if (hasCategory) {
        score += 35; // Category match, different brand
      }
      else {
        score -= 30; // No match
      }
    }
    else {
      // Single term search (brand OR category)
      const brandMatch = productBrand === queryType;
      const categoryMatch = checkProductCategory(productText, productName, queryType);
      
      if (brandMatch) {
        score += 45; // Strong brand match
      }
      else if (categoryMatch) {
        score += 40; // Strong category match
      }
      else {
        score -= 25; // No match penalty
      }
    }
  }

  // Enhanced Price compliance (25% weight - budget is critical)
  if (query.priceMax) {
    if (product.price <= query.priceMax) {
      // Reward products that offer great value within budget
      const budgetUsage = product.price / query.priceMax;
      if (budgetUsage <= 0.7) {
        score += 25; // Excellent value - well under budget
      } else if (budgetUsage <= 0.85) {
        score += 22; // Great value
      } else if (budgetUsage <= 0.95) {
        score += 18; // Good value
      } else {
        score += 15; // Just within budget
      }
    } else {
      // Heavy penalty for exceeding budget - this is critical
      score -= 50; // Budget violations are unacceptable
    }
  }

  if (query.priceMin && product.price >= query.priceMin) {
    score += 8;
  }

  // Enhanced Rating and brand quality (20% weight)
  if (query.rating && product.rating >= query.rating) {
    score += 15;
  }
  
  // Brand quality bonus based on known premium brands
  const premiumBrands = ['samsung', 'lg', 'daikin', 'sony', 'hitachi'];
  const reliableBrands = ['walton', 'vision', 'minister', 'midea'];
  
  if (premiumBrands.includes(productBrand)) {
    score += 12; // Premium brand bonus
  } else if (reliableBrands.includes(productBrand)) {
    score += 8; // Local/reliable brand bonus
  }
  
  // Rating quality bonus
  if (product.rating >= 4.7) {
    score += 12; // Excellent rating
  } else if (product.rating >= 4.5) {
    score += 8; // Very good rating
  } else if (product.rating >= 4.0) {
    score += 4; // Good rating
  }

  // Enhanced Specifications match (10% weight)
  if (query.specifications) {
    Object.entries(query.specifications).forEach(([key, value]) => {
      if (productText.includes(value.toLowerCase())) {
        score += 12; // Higher weight for spec matches
      }
    });
  }

  // Features match (5% weight)
  if (query.features && query.features.length > 0) {
    query.features.forEach(feature => {
      if (productText.includes(feature.toLowerCase())) {
        score += 6;
      }
    });
  }

  return Math.max(0, score); // Ensure score doesn't go negative
}

export function generateRecommendations(
  searchResults: Product[], 
  allProducts: Product[], 
  query: SearchQuery
): ProductRecommendation {
  try {
    const topResult = searchResults[0];
    
    if (!topResult) {
      return { similar: [], upgrade: [], valuePick: [] };
    }

    // Extract product type from query or infer from the top result
    const productType = (query && query.productType) ? query.productType : extractProductTypeFromName(topResult.name);

  // Filter products by the same category/type for more relevant recommendations
  const sameTypeProducts = allProducts.filter(p => {
    const productText = `${p.name} ${p.description || ''}`.toLowerCase();
    return productText.includes(productType.toLowerCase()) && p.id !== topResult.id;
  });

  // Similar products (within 15% of budget, similar specs)
  const targetPrice = query.priceMax || topResult.price;
  const similar = sameTypeProducts
    .filter(p => 
      Math.abs(p.price - targetPrice) <= targetPrice * 0.15 &&
      Math.abs(p.rating - topResult.rating) <= 0.5
    )
    .sort((a, b) => Math.abs(a.price - targetPrice) - Math.abs(b.price - targetPrice))
    .slice(0, 3);

  // Upgrade options (slightly over budget but better features - key for budget recommendations)
  const maxUpgradePrice = query.priceMax ? query.priceMax * 1.15 : topResult.price * 1.3;
  const minUpgradePrice = query.priceMax ? query.priceMax : topResult.price;
  
  const upgrade = sameTypeProducts
    .filter(p => 
      p.price > minUpgradePrice &&
      p.price <= maxUpgradePrice &&
      (p.rating > topResult.rating || p.reviewCount > topResult.reviewCount)
    )
    .sort((a, b) => {
      // Prioritize by value: better rating per extra cost
      const aValue = (a.rating - topResult.rating) / (a.price - minUpgradePrice);
      const bValue = (b.rating - topResult.rating) / (b.price - minUpgradePrice);
      return bValue - aValue;
    })
    .slice(0, 3);

  // Value picks (significantly cheaper but still good quality)
  const maxValuePrice = query.priceMax ? query.priceMax * 0.85 : topResult.price * 0.8;
  const valuePick = sameTypeProducts
    .filter(p => 
      p.price <= maxValuePrice &&
      p.rating >= (topResult.rating - 0.7) // Allow slightly lower rating for significant savings
    )
    .sort((a, b) => {
      // Prioritize by value: best rating per price ratio
      const aValue = a.rating / a.price;
      const bValue = b.rating / b.price;
      return bValue - aValue;
    })
    .slice(0, 3);

    return { similar, upgrade, valuePick };
  } catch (error) {
    console.error('Error generating recommendations:', error);
    return { similar: [], upgrade: [], valuePick: [] };
  }
}

function extractProductTypeFromName(productName: string): string {
  const name = productName.toLowerCase();
  if (name.includes('air conditioner') || name.includes('ac')) return 'air conditioner';
  if (name.includes('refrigerator') || name.includes('fridge')) return 'refrigerator';
  if (name.includes('tv') || name.includes('television')) return 'tv';
  if (name.includes('washing machine') || name.includes('washer')) return 'washing machine';
  if (name.includes('microwave')) return 'microwave';
  if (name.includes('smartphone') || name.includes('phone')) return 'smartphone';
  return 'appliance';
}

export function generateAutoSuggestions(query: string): string[] {
  const suggestions: string[] = [];
  
  // Common typo corrections and suggestions
  const commonQueries = [
    "1.5 ton AC under 50,000 BDT",
    "Best smartphone under 30,000 BDT",
    "Gaming laptop with 16GB RAM",
    "Wireless earbuds under 5,000 BDT",
    "4K smart TV 55 inch",
    "Inverter AC with 5 star rating",
    "iPhone 14 Pro Max 256GB",
    "MacBook Air M2 chip",
    "Samsung Galaxy S23 Ultra"
  ];

  // Find similar queries
  const queryLower = query.toLowerCase();
  commonQueries.forEach(suggestion => {
    if (suggestion.toLowerCase().includes(queryLower) || 
        queryLower.includes(suggestion.toLowerCase().substring(0, 5))) {
      suggestions.push(suggestion);
    }
  });

  return suggestions.slice(0, 5);
}

export function generateSmartSuggestions(query: string, products: Product[]): string[] {
  const suggestions: string[] = [];
  const queryLower = query.toLowerCase();
  
  // Extract unique brands from products
  const brands = Array.from(new Set(products.map(p => {
    const name = p.name.toLowerCase();
    const knownBrands = ['samsung', 'lg', 'walton', 'vision', 'minister', 'daikin', 'sony', 'hitachi', 'midea', 'xiaomi'];
    return knownBrands.find(brand => name.includes(brand));
  }).filter(Boolean)));

  // Brand suggestions
  brands.forEach(brand => {
    if (brand && brand.includes(queryLower)) {
      suggestions.push(`${brand.charAt(0).toUpperCase() + brand.slice(1)} refrigerator`);
      suggestions.push(`${brand.charAt(0).toUpperCase() + brand.slice(1)} AC under 80000`);
      suggestions.push(`${brand.charAt(0).toUpperCase() + brand.slice(1)} TV 4K`);
    }
  });

  // Category suggestions
  const categories = ['AC', 'refrigerator', 'TV', 'washing machine', 'smartphone', 'microwave'];
  categories.forEach(category => {
    if (category.toLowerCase().includes(queryLower)) {
      suggestions.push(`Best ${category} under 50000`);
      suggestions.push(`${category} with high rating`);
      suggestions.push(`Energy efficient ${category}`);
    }
  });

  // Price-based suggestions
  if (queryLower.includes('under') || queryLower.includes('budget')) {
    suggestions.push('AC under 60000');
    suggestions.push('Smartphone under 30000');
    suggestions.push('TV under 80000');
    suggestions.push('Refrigerator under 100000');
  }

  // Feature-based suggestions
  if (queryLower.includes('smart')) {
    suggestions.push('Smart TV 55 inch');
    suggestions.push('Smart AC with WiFi');
    suggestions.push('Smart refrigerator');
  }

  if (queryLower.includes('inverter')) {
    suggestions.push('Inverter AC 1.5 ton');
    suggestions.push('Inverter refrigerator');
    suggestions.push('5 star inverter AC');
  }

  // Common search patterns
  const commonSuggestions = [
    '1.5 ton AC under 60000',
    'Samsung refrigerator 253L',
    'LG inverter AC',
    'Walton smart TV',
    'Best value smartphone',
    'Energy efficient appliances'
  ];

  commonSuggestions.forEach(suggestion => {
    if (suggestion.toLowerCase().includes(queryLower) && queryLower.length >= 2) {
      suggestions.push(suggestion);
    }
  });

  return [...new Set(suggestions)].slice(0, 6);
}

export function applyAdvancedFilters(products: Product[], filters: any): Product[] {
  let filtered = [...products];

  // Price filters
  if (filters.minPrice) {
    filtered = filtered.filter(p => p.price >= filters.minPrice);
  }
  if (filters.maxPrice) {
    filtered = filtered.filter(p => p.price <= filters.maxPrice);
  }

  // Brand filter
  if (filters.brand) {
    const brandLower = filters.brand.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(brandLower));
  }

  // Category filter
  if (filters.category) {
    const categoryLower = filters.category.toLowerCase();
    filtered = filtered.filter(p => {
      const productText = `${p.name} ${p.description || ''}`.toLowerCase();
      return checkProductCategory(productText, p.name.toLowerCase(), categoryLower);
    });
  }

  // Rating filter
  if (filters.minRating) {
    filtered = filtered.filter(p => p.rating >= filters.minRating);
  }

  // Features filter
  if (filters.features && filters.features.length > 0) {
    filtered = filtered.filter(p => {
      const productText = `${p.name} ${p.description || ''}`.toLowerCase();
      return filters.features.some((feature: string) => 
        productText.includes(feature.toLowerCase())
      );
    });
  }

  // Stock filter
  if (filters.inStock !== undefined) {
    filtered = filtered.filter(p => p.inStock === filters.inStock);
  }

  // Sale filter
  if (filters.onSale !== undefined) {
    filtered = filtered.filter(p => p.isSale === filters.onSale);
  }

  // Sorting
  switch (filters.sortBy) {
    case 'price-low':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'price-high':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'rating':
      filtered.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      filtered.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));
      break;
    case 'popular':
      filtered.sort((a, b) => b.reviewCount - a.reviewCount);
      break;
    default:
      // Keep relevance order
      break;
  }

  return filtered;
}
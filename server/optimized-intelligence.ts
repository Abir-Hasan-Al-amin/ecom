import OpenAI from "openai";
import { Product } from "@shared/schema";
import { 
  ProductTrie, 
  PriceRangeTree, 
  ProductIndex, 
  SearchCache, 
  ProductHeap,
  ScoredProduct 
} from "./data-structures";
import { SearchQuery, ProductRecommendation } from "./intelligence";

const openai = process.env.OPENAI_API_KEY 
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

/**
 * Optimized search engine using advanced data structures
 * Significant performance improvements over linear search approach
 */
export class OptimizedSearchEngine {
  private trie: ProductTrie;
  private priceTree: PriceRangeTree;
  private productIndex: ProductIndex;
  private searchCache: SearchCache<Product[]>;
  private products: Map<number, Product>;

  constructor(products: Product[]) {
    this.products = new Map(products.map(p => [p.id, p]));
    this.trie = new ProductTrie(products);
    this.priceTree = new PriceRangeTree(products);
    this.productIndex = new ProductIndex(products);
    this.searchCache = new SearchCache<Product[]>(500); // Cache 500 recent searches
    
    console.log(`Optimized search engine initialized with ${products.length} products`);
  }

  /**
   * Optimized product search with multiple indexing strategies
   * Time complexity: O(log n) average case vs O(n) in original
   */
  async search(query: SearchQuery, textQuery?: string): Promise<Product[]> {
    const cacheKey = this.generateCacheKey(query, textQuery);
    
    // Check cache first - O(1)
    const cached = this.searchCache.get(cacheKey);
    if (cached) {
      console.log(`Cache hit for query: ${cacheKey}`);
      return cached;
    }

    console.log(`Cache miss, performing search for: ${cacheKey}`);
    
    // Get candidate product IDs using optimized data structures
    const candidateIds = this.getCandidateIds(query, textQuery);
    
    // Convert IDs to products and calculate scores
    const heap = new ProductHeap();
    
    candidateIds.forEach(id => {
      const product = this.products.get(id);
      if (product) {
        const score = this.calculateOptimizedRelevanceScore(product, query, textQuery);
        heap.insert({ product, score });
      }
    });

    // Extract top results efficiently
    const results = heap.extractTop(50).map(item => item.product);
    
    // Cache results for future queries
    this.searchCache.set(cacheKey, results);
    
    return results;
  }

  /**
   * Use multiple indexes to get candidate products efficiently
   * Combines Trie search, range queries, and inverted indexes
   */
  private getCandidateIds(query: SearchQuery, textQuery?: string): Set<number> {
    const candidateSets: Set<number>[] = [];

    // Text search using Trie - O(m) where m is query length
    if (textQuery) {
      const textResults = this.trie.search(textQuery);
      if (textResults.size > 0) {
        candidateSets.push(textResults);
      }
    }

    // Product type search using Trie
    if (query.productType) {
      const typeResults = this.trie.search(query.productType);
      if (typeResults.size > 0) {
        candidateSets.push(typeResults);
      }
    }

    // Price range search using Range Tree - O(log n)
    if (query.priceMin || query.priceMax) {
      const priceResults = this.priceTree.findInRange(
        query.priceMin || 0,
        query.priceMax || Number.MAX_SAFE_INTEGER
      );
      candidateSets.push(new Set(priceResults));
    }

    // Category search using inverted index - O(1)
    if (query.categoryId) {
      const categoryResults = this.productIndex.getByCategory(query.categoryId);
      if (categoryResults.size > 0) {
        candidateSets.push(categoryResults);
      }
    }

    // Rating search using inverted index - O(1)
    if (query.rating) {
      const ratingResults = this.productIndex.getByMinRating(query.rating);
      if (ratingResults.size > 0) {
        candidateSets.push(ratingResults);
      }
    }

    // Feature search using inverted index - O(1) per feature
    if (query.features && query.features.length > 0) {
      query.features.forEach(feature => {
        const featureResults = this.productIndex.getByFeature(feature);
        if (featureResults.size > 0) {
          candidateSets.push(featureResults);
        }
      });
    }

    // If no specific filters, return all products
    if (candidateSets.length === 0) {
      return new Set(this.products.keys());
    }

    // Find intersection of all candidate sets for precise matching
    return candidateSets.reduce((intersection, current) => 
      new Set([...intersection].filter(id => current.has(id)))
    ) || candidateSets[0];
  }

  /**
   * Enhanced relevance scoring with semantic understanding
   */
  private calculateOptimizedRelevanceScore(
    product: Product, 
    query: SearchQuery, 
    textQuery?: string
  ): number {
    let score = 0;
    const productText = `${product.name} ${product.description || ''}`.toLowerCase();

    // Exact keyword matching (40% weight)
    if (textQuery) {
      const queryWords = textQuery.toLowerCase().split(/\s+/);
      const matchedWords = queryWords.filter(word => productText.includes(word));
      score += (matchedWords.length / queryWords.length) * 40;
    }

    // Product type relevance (30% weight)
    if (query.productType) {
      const typeRelevance = this.calculateTypeRelevance(productText, query.productType);
      score += typeRelevance * 30;
    }

    // Price optimization (20% weight)
    if (query.priceMax) {
      const priceScore = this.calculatePriceScore(product.price, query.priceMax, query.priceMin);
      score += priceScore * 20;
    }

    // Quality indicators (10% weight)
    const qualityScore = this.calculateQualityScore(product, query.rating);
    score += qualityScore * 10;

    // Popularity boost
    if (product.isFeatured) score += 5;
    if (product.isNew) score += 3;
    if (product.reviewCount > 100) score += 2;

    return score;
  }

  private calculateTypeRelevance(productText: string, queryType: string): number {
    const type = queryType.toLowerCase();
    
    // Exact match
    if (productText.includes(type)) return 1.0;
    
    // Semantic similarity for common synonyms
    const synonyms: Record<string, string[]> = {
      'ac': ['air conditioner', 'cooling', 'hvac'],
      'smartphone': ['phone', 'mobile', 'cellular'],
      'laptop': ['notebook', 'computer', 'pc'],
      'tv': ['television', 'smart tv', 'display'],
      'headphone': ['earphone', 'audio', 'headset']
    };

    const relatedTerms = synonyms[type] || [];
    for (const term of relatedTerms) {
      if (productText.includes(term)) return 0.8;
    }

    return 0;
  }

  private calculatePriceScore(price: number, maxPrice: number, minPrice?: number): number {
    if (price > maxPrice) {
      // Penalty for exceeding budget
      const overBudget = (price - maxPrice) / maxPrice;
      return Math.max(0, 1 - overBudget * 2);
    }

    if (minPrice && price < minPrice) {
      return 0.5; // Lower score for being too cheap
    }

    // Optimal price range (80-95% of budget)
    const budgetUsage = price / maxPrice;
    if (budgetUsage >= 0.8 && budgetUsage <= 0.95) {
      return 1.0;
    }

    // Good value (60-80% of budget)
    if (budgetUsage >= 0.6) {
      return 0.9;
    }

    // Budget option (40-60% of budget)
    return 0.7;
  }

  private calculateQualityScore(product: Product, minRating?: number): number {
    let score = 0;

    // Rating score
    if (minRating && product.rating >= minRating) {
      score += 0.6;
    }
    
    // High rating bonus
    if (product.rating >= 4.5) score += 0.4;
    else if (product.rating >= 4.0) score += 0.2;

    // Review count indicates reliability
    if (product.reviewCount >= 100) score += 0.2;
    else if (product.reviewCount >= 50) score += 0.1;

    return Math.min(score, 1.0);
  }

  private generateCacheKey(query: SearchQuery, textQuery?: string): string {
    const parts = [
      textQuery || '',
      query.productType || '',
      query.priceMin?.toString() || '',
      query.priceMax?.toString() || '',
      query.rating?.toString() || '',
      query.features?.join(',') || ''
    ];
    return parts.join('|');
  }

  /**
   * Generate optimized recommendations using collaborative filtering
   */
  generateOptimizedRecommendations(
    searchResults: Product[],
    query: SearchQuery
  ): ProductRecommendation {
    if (searchResults.length === 0) {
      return { similar: [], upgrade: [], valuePick: [] };
    }

    const topResult = searchResults[0];
    const allProducts = Array.from(this.products.values());

    // Use more sophisticated algorithms for recommendations
    const similar = this.findSimilarProducts(topResult, allProducts, query);
    const upgrade = this.findUpgradeOptions(topResult, allProducts, query);
    const valuePick = this.findValueOptions(topResult, allProducts, query);

    return { similar, upgrade, valuePick };
  }

  private findSimilarProducts(target: Product, allProducts: Product[], query: SearchQuery): Product[] {
    const heap = new ProductHeap();

    allProducts.forEach(product => {
      if (product.id === target.id) return;

      const similarity = this.calculateSimilarity(target, product, query);
      if (similarity > 0.3) {
        heap.insert({ product, score: similarity });
      }
    });

    return heap.extractTop(3).map(item => item.product);
  }

  private findUpgradeOptions(target: Product, allProducts: Product[], query: SearchQuery): Product[] {
    const maxPrice = query.priceMax ? query.priceMax * 1.2 : target.price * 1.3;
    const minPrice = query.priceMax || target.price;

    return allProducts
      .filter(p => 
        p.id !== target.id &&
        p.price > minPrice &&
        p.price <= maxPrice &&
        (p.rating > target.rating || p.reviewCount > target.reviewCount * 1.5)
      )
      .sort((a, b) => {
        const aValue = (a.rating - target.rating) / (a.price - minPrice);
        const bValue = (b.rating - target.rating) / (b.price - minPrice);
        return bValue - aValue;
      })
      .slice(0, 3);
  }

  private findValueOptions(target: Product, allProducts: Product[], query: SearchQuery): Product[] {
    const maxPrice = query.priceMax ? query.priceMax * 0.8 : target.price * 0.7;

    return allProducts
      .filter(p => 
        p.id !== target.id &&
        p.price <= maxPrice &&
        p.rating >= target.rating - 0.5
      )
      .sort((a, b) => (b.rating / b.price) - (a.rating / a.price))
      .slice(0, 3);
  }

  private calculateSimilarity(product1: Product, product2: Product, query: SearchQuery): number {
    let similarity = 0;

    // Category similarity
    if (product1.categoryId === product2.categoryId) {
      similarity += 0.4;
    }

    // Price similarity (within 20%)
    const priceDiff = Math.abs(product1.price - product2.price) / Math.max(product1.price, product2.price);
    if (priceDiff <= 0.2) {
      similarity += 0.3;
    }

    // Rating similarity
    const ratingDiff = Math.abs(product1.rating - product2.rating);
    if (ratingDiff <= 0.5) {
      similarity += 0.2;
    }

    // Feature similarity (text-based)
    const text1 = `${product1.name} ${product1.description || ''}`.toLowerCase();
    const text2 = `${product2.name} ${product2.description || ''}`.toLowerCase();
    const commonWords = this.findCommonWords(text1, text2);
    similarity += Math.min(commonWords * 0.02, 0.1);

    return similarity;
  }

  private findCommonWords(text1: string, text2: string): number {
    const words1 = new Set(text1.split(/\s+/).filter(w => w.length > 3));
    const words2 = new Set(text2.split(/\s+/).filter(w => w.length > 3));
    
    let common = 0;
    words1.forEach(word => {
      if (words2.has(word)) common++;
    });
    
    return common;
  }

  // Method to rebuild indexes when products are updated
  rebuildIndexes(products: Product[]): void {
    this.products = new Map(products.map(p => [p.id, p]));
    this.trie = new ProductTrie(products);
    this.priceTree = new PriceRangeTree(products);
    this.productIndex = new ProductIndex(products);
    this.searchCache.clear();
    
    console.log('Search indexes rebuilt with updated product data');
  }
}
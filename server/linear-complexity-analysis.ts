/**
 * Linear Complexity (O(n)) Analysis for FOXYBD Data Structures
 * This file analyzes and demonstrates all O(n) operations in the system
 */

import { Product, Category, User, Order } from "@shared/schema";

export class LinearComplexityAnalyzer {
  
  /**
   * ANALYSIS: Linear Search Operations - O(n)
   * Sequential scanning through collections
   */
  static analyzeLinearSearchOperations() {
    return {
      operation: "Linear Search",
      complexity: "O(n)",
      description: "Sequential scan through all elements until match found",
      examples: [
        "getUserByEmail(email) - Scan all users for email match",
        "getProductBySlug(slug) - Search products by slug",
        "getCategoryBySlug(slug) - Find category by slug",
        "filterProductsByFeature(feature) - Check all products for feature"
      ],
      characteristics: {
        bestCase: "O(1) - Element found at first position",
        averageCase: "O(n/2) - Element found in middle",
        worstCase: "O(n) - Element at end or not found",
        spaceComplexity: "O(1) - No additional space needed"
      },
      whenToUse: [
        "Unsorted data collections",
        "Small datasets (< 100 items)",
        "One-time searches",
        "String pattern matching"
      ]
    };
  }

  /**
   * ANALYSIS: Array Traversal Operations - O(n)
   * Processing every element in a collection
   */
  static analyzeArrayTraversalOperations() {
    return {
      operation: "Array Traversal",
      complexity: "O(n)",
      description: "Visit every element in the collection exactly once",
      examples: [
        "calculateTotalInventoryValue() - Sum all product prices",
        "findAverageRating() - Calculate mean rating across products",
        "validateAllProducts() - Check each product for completeness",
        "exportProductsCsv() - Convert all products to CSV format"
      ],
      unavoidableScenarios: [
        "Data aggregation operations",
        "Report generation",
        "Data validation",
        "Format conversions",
        "Statistical calculations"
      ],
      optimizationStrategies: [
        "Batch processing for multiple operations",
        "Early termination when possible",
        "Parallel processing for independent operations",
        "Caching results for repeated calculations"
      ]
    };
  }

  /**
   * ANALYSIS: Filtering Operations - O(n)
   * Selecting subset of elements based on criteria
   */
  static analyzeFilteringOperations() {
    return {
      operation: "Data Filtering",
      complexity: "O(n)",
      description: "Examine each element to determine inclusion in result set",
      examples: [
        "getProductsByCategory(categoryId) - Filter by category",
        "getOutOfStockProducts() - Find unavailable items",
        "getUsersByRegistrationDate(date) - Filter users by date",
        "getHighRatedProducts(minRating) - Products above rating threshold"
      ],
      filteringTypes: {
        singleCriteria: "O(n) - One condition per element",
        multipleCriteria: "O(n * k) where k is number of conditions",
        complexPredicates: "O(n * f(x)) where f(x) is predicate complexity"
      },
      realWorldApplications: [
        "Product catalog filtering",
        "Search result refinement",
        "User segmentation",
        "Inventory management"
      ]
    };
  }

  /**
   * ANALYSIS: Aggregation Operations - O(n)
   * Computing summary statistics from collections
   */
  static analyzeAggregationOperations() {
    return {
      operation: "Data Aggregation",
      complexity: "O(n)",
      description: "Combine all elements to produce summary result",
      operations: {
        sum: "O(n) - Add all values",
        average: "O(n) - Sum divided by count",
        min_max: "O(n) - Track extremes during scan",
        count: "O(n) - Count elements meeting criteria",
        groupBy: "O(n) - Categorize elements"
      },
      businessMetrics: [
        "Total revenue calculation",
        "Average order value",
        "Product popularity ranking",
        "Customer lifetime value",
        "Inventory turnover rates"
      ],
      optimizationTechniques: [
        "Incremental updates for running totals",
        "Precomputed aggregates for common queries",
        "Streaming aggregation for large datasets",
        "Parallel reduction algorithms"
      ]
    };
  }

  /**
   * ANALYSIS: String Matching Operations - O(n*m)
   * Text search and pattern matching
   */
  static analyzeStringMatchingOperations() {
    return {
      operation: "String Pattern Matching",
      complexity: "O(n*m) where n=text length, m=pattern length",
      description: "Search for patterns within text content",
      algorithms: {
        naive: "O(n*m) - Simple character-by-character comparison",
        boyerMoore: "O(n/m) best case, O(n*m) worst case",
        kmp: "O(n+m) - Knuth-Morris-Pratt algorithm",
        rabinKarp: "O(n+m) average, O(n*m) worst case"
      },
      ecommerceApplications: [
        "Product name search",
        "Description keyword matching",
        "Category name lookup",
        "User review analysis",
        "SKU pattern matching"
      ],
      optimization: "Use Trie or full-text search indexes for better performance"
    };
  }

  /**
   * DEMONSTRATION: Linear Search Implementation with Analysis
   */
  static createAnalyzedLinearSearch<T>(
    items: T[], 
    predicate: (item: T) => boolean
  ): LinearSearchResult<T> {
    return new AnalyzedLinearSearch(items, predicate).execute();
  }
}

/**
 * Linear Search Implementation with Step Tracking
 */
export class AnalyzedLinearSearch<T> {
  private items: T[];
  private predicate: (item: T) => boolean;
  private operationCount: number = 0;
  private comparisons: number = 0;

  constructor(items: T[], predicate: (item: T) => boolean) {
    this.items = items;
    this.predicate = predicate;
  }

  execute(logSteps: boolean = false): LinearSearchResult<T> {
    const start = performance.now();
    const results: T[] = [];
    
    if (logSteps) {
      console.log(`🔍 Starting linear search through ${this.items.length} items...`);
    }

    for (let i = 0; i < this.items.length; i++) {
      this.operationCount++;
      const item = this.items[i];
      
      if (logSteps && this.operationCount <= 10) {
        console.log(`  Step ${this.operationCount}: Examining item ${i}`);
      }

      this.comparisons++;
      if (this.predicate(item)) {
        results.push(item);
        
        if (logSteps) {
          console.log(`    ✓ Match found at position ${i}`);
        }
      }
    }

    const searchTime = performance.now() - start;

    if (logSteps) {
      console.log(`📊 Linear search completed:`);
      console.log(`   Total operations: ${this.operationCount}`);
      console.log(`   Comparisons made: ${this.comparisons}`);
      console.log(`   Results found: ${results.length}`);
      console.log(`   Time: ${searchTime.toFixed(4)}ms`);
      console.log(`   Complexity: O(${this.items.length}) - Examined every item`);
    }

    return {
      results,
      operationCount: this.operationCount,
      comparisons: this.comparisons,
      searchTime,
      efficiency: (results.length / this.operationCount) * 100,
      dataSize: this.items.length
    };
  }
}

/**
 * Linear Aggregation Operations with Performance Tracking
 */
export class LinearAggregationAnalyzer {
  
  static analyzeProductMetrics(products: Product[]): ProductMetricsResult {
    const start = performance.now();
    let operations = 0;
    
    console.log(`📈 Computing product metrics for ${products.length} products...`);

    // Total inventory value - O(n)
    let totalValue = 0;
    for (const product of products) {
      operations++;
      totalValue += product.price;
    }

    // Average rating - O(n)
    let totalRating = 0;
    let ratedProducts = 0;
    for (const product of products) {
      operations++;
      if (product.rating > 0) {
        totalRating += product.rating;
        ratedProducts++;
      }
    }
    const averageRating = ratedProducts > 0 ? totalRating / ratedProducts : 0;

    // Price range - O(n)
    let minPrice = Number.MAX_VALUE;
    let maxPrice = 0;
    for (const product of products) {
      operations++;
      minPrice = Math.min(minPrice, product.price);
      maxPrice = Math.max(maxPrice, product.price);
    }

    // Category distribution - O(n)
    const categoryCount = new Map<number, number>();
    for (const product of products) {
      operations++;
      if (product.categoryId) {
        const count = categoryCount.get(product.categoryId) || 0;
        categoryCount.set(product.categoryId, count + 1);
      }
    }

    // Stock status count - O(n)
    let inStockCount = 0;
    let outOfStockCount = 0;
    for (const product of products) {
      operations++;
      if (product.inStock) {
        inStockCount++;
      } else {
        outOfStockCount++;
      }
    }

    const processingTime = performance.now() - start;

    console.log(`✓ Aggregation completed in ${operations} operations (${processingTime.toFixed(4)}ms)`);

    return {
      totalProducts: products.length,
      totalInventoryValue: totalValue,
      averageRating: parseFloat(averageRating.toFixed(2)),
      priceRange: { min: minPrice, max: maxPrice },
      categoryDistribution: Object.fromEntries(categoryCount),
      stockStatus: { inStock: inStockCount, outOfStock: outOfStockCount },
      metrics: {
        operations,
        processingTimeMs: processingTime,
        complexity: `O(${products.length})`,
        operationsPerItem: operations / products.length
      }
    };
  }

  static findProductsByComplexCriteria(
    products: Product[], 
    criteria: ComplexProductCriteria
  ): ComplexFilterResult {
    const start = performance.now();
    let operations = 0;
    let matches = 0;
    const results: Product[] = [];

    console.log(`🔍 Applying complex filtering to ${products.length} products...`);

    for (const product of products) {
      operations++;
      let meetsCriteria = true;

      // Price range check
      if (criteria.priceMin !== undefined) {
        operations++;
        if (product.price < criteria.priceMin) meetsCriteria = false;
      }

      if (criteria.priceMax !== undefined) {
        operations++;
        if (product.price > criteria.priceMax) meetsCriteria = false;
      }

      // Rating check
      if (criteria.minRating !== undefined) {
        operations++;
        if (product.rating < criteria.minRating) meetsCriteria = false;
      }

      // Category check
      if (criteria.categoryIds && criteria.categoryIds.length > 0) {
        operations++;
        if (!criteria.categoryIds.includes(product.categoryId || 0)) {
          meetsCriteria = false;
        }
      }

      // Text search in name/description
      if (criteria.searchText) {
        operations++;
        const searchText = criteria.searchText.toLowerCase();
        const productText = `${product.name} ${product.description || ''}`.toLowerCase();
        if (!productText.includes(searchText)) {
          meetsCriteria = false;
        }
      }

      // Stock status
      if (criteria.inStockOnly !== undefined) {
        operations++;
        if (criteria.inStockOnly && !product.inStock) {
          meetsCriteria = false;
        }
      }

      // Feature flags
      if (criteria.featuredOnly) {
        operations++;
        if (!product.isFeatured) meetsCriteria = false;
      }

      if (criteria.newOnly) {
        operations++;
        if (!product.isNew) meetsCriteria = false;
      }

      if (criteria.saleOnly) {
        operations++;
        if (!product.isSale) meetsCriteria = false;
      }

      if (meetsCriteria) {
        matches++;
        results.push(product);
      }
    }

    const filterTime = performance.now() - start;

    console.log(`✓ Complex filtering completed: ${matches}/${products.length} matches in ${operations} operations`);

    return {
      results,
      totalMatches: matches,
      totalProcessed: products.length,
      operations,
      processingTimeMs: filterTime,
      efficiency: (matches / products.length) * 100,
      complexity: `O(${products.length} * k) where k is criteria complexity`,
      averageOperationsPerItem: operations / products.length
    };
  }
}

/**
 * Linear Complexity Verification Tests
 */
export class LinearComplexityTests {
  
  static verifyLinearScaling(products: Product[]): LinearScalingResult[] {
    console.log("📊 Testing Linear O(n) Scaling Characteristics...");
    
    const results: LinearScalingResult[] = [];
    const sizes = [10, 25, 50, 100, Math.min(200, products.length)];
    
    for (const size of sizes) {
      const subset = products.slice(0, Math.min(size, products.length));
      
      // Test linear search
      const searchResult = new AnalyzedLinearSearch(
        subset,
        (product: Product) => product.price > 30000
      ).execute(false);
      
      // Test aggregation
      const aggregationStart = performance.now();
      const metrics = LinearAggregationAnalyzer.analyzeProductMetrics(subset);
      const aggregationTime = performance.now() - aggregationStart;
      
      results.push({
        dataSize: size,
        linearSearch: {
          operations: searchResult.operationCount,
          timeMs: searchResult.searchTime,
          complexity: `O(${size})`
        },
        aggregation: {
          operations: metrics.metrics.operations,
          timeMs: aggregationTime,
          complexity: `O(${size})`
        },
        scalingFactor: size / 10, // Relative to smallest test
        efficiency: `${((searchResult.operationCount / size) * 100).toFixed(1)}%`
      });
    }
    
    return results;
  }

  static demonstrateLinearGrowth(): LinearGrowthDemo {
    const results = [];
    const sizes = [10, 50, 100, 500, 1000, 5000, 10000];
    
    for (const n of sizes) {
      const operations = n; // Linear operations
      const timeEstimate = n * 0.001; // Assume 1μs per operation
      
      results.push({
        dataSize: n,
        operations,
        timeEstimateMs: timeEstimate,
        scalingRatio: n / 10,
        efficiency: `${(100 / n).toFixed(3)}%`
      });
    }
    
    return {
      title: "Linear Growth Demonstration O(n)",
      explanation: "Operations grow proportionally with data size",
      results,
      insight: "Linear algorithms scale predictably but can become slow for large datasets",
      comparison: {
        linear: "10,000 items = 10,000 operations",
        logarithmic: "10,000 items = 14 operations",
        constant: "10,000 items = 1 operation"
      }
    };
  }

  static benchmarkStringMatching(products: Product[], searchTerm: string): StringMatchingResult {
    console.log(`🔤 Benchmarking string matching for "${searchTerm}" across ${products.length} products...`);
    
    const start = performance.now();
    let operations = 0;
    let matches = 0;
    const matchedProducts: Product[] = [];
    
    for (const product of products) {
      operations++;
      const productText = `${product.name} ${product.description || ''}`.toLowerCase();
      const searchLower = searchTerm.toLowerCase();
      
      // Simple substring search - O(n*m)
      if (productText.includes(searchLower)) {
        matches++;
        matchedProducts.push(product);
      }
      
      // Additional operations for character-by-character analysis
      operations += productText.length * searchLower.length / 100; // Simplified calculation
    }
    
    const searchTime = performance.now() - start;
    
    return {
      searchTerm,
      totalProducts: products.length,
      matchesFound: matches,
      matchedProducts: matchedProducts.slice(0, 5), // First 5 for preview
      operations,
      searchTimeMs: searchTime,
      averageTextLength: products.reduce((sum, p) => sum + (p.name.length + (p.description?.length || 0)), 0) / products.length,
      complexity: `O(n*m) where n=${products.length}, m=${searchTerm.length}`,
      efficiency: `${(matches / products.length * 100).toFixed(2)}% match rate`
    };
  }
}

// Type definitions
interface LinearSearchResult<T> {
  results: T[];
  operationCount: number;
  comparisons: number;
  searchTime: number;
  efficiency: number;
  dataSize: number;
}

interface ProductMetricsResult {
  totalProducts: number;
  totalInventoryValue: number;
  averageRating: number;
  priceRange: { min: number; max: number };
  categoryDistribution: Record<number, number>;
  stockStatus: { inStock: number; outOfStock: number };
  metrics: {
    operations: number;
    processingTimeMs: number;
    complexity: string;
    operationsPerItem: number;
  };
}

interface ComplexProductCriteria {
  priceMin?: number;
  priceMax?: number;
  minRating?: number;
  categoryIds?: number[];
  searchText?: string;
  inStockOnly?: boolean;
  featuredOnly?: boolean;
  newOnly?: boolean;
  saleOnly?: boolean;
}

interface ComplexFilterResult {
  results: Product[];
  totalMatches: number;
  totalProcessed: number;
  operations: number;
  processingTimeMs: number;
  efficiency: number;
  complexity: string;
  averageOperationsPerItem: number;
}

interface LinearScalingResult {
  dataSize: number;
  linearSearch: {
    operations: number;
    timeMs: number;
    complexity: string;
  };
  aggregation: {
    operations: number;
    timeMs: number;
    complexity: string;
  };
  scalingFactor: number;
  efficiency: string;
}

interface LinearGrowthDemo {
  title: string;
  explanation: string;
  results: Array<{
    dataSize: number;
    operations: number;
    timeEstimateMs: number;
    scalingRatio: number;
    efficiency: string;
  }>;
  insight: string;
  comparison: {
    linear: string;
    logarithmic: string;
    constant: string;
  };
}

interface StringMatchingResult {
  searchTerm: string;
  totalProducts: number;
  matchesFound: number;
  matchedProducts: Product[];
  operations: number;
  searchTimeMs: number;
  averageTextLength: number;
  complexity: string;
  efficiency: string;
}
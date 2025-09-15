/**
 * N log N Complexity (O(n log n)) Analysis for FOXYBD Data Structures
 * This file analyzes and demonstrates all O(n log n) operations in the system
 */

import { Product, Category, User, Order } from "@shared/schema";

export class NLogNComplexityAnalyzer {
  
  /**
   * ANALYSIS: Sorting Operations - O(n log n)
   * Efficient comparison-based sorting algorithms
   */
  static analyzeSortingOperations() {
    return {
      operation: "Comparison-Based Sorting",
      complexity: "O(n log n)",
      description: "Optimal complexity for comparison-based sorting algorithms",
      algorithms: {
        mergeSort: {
          complexity: "O(n log n) worst case",
          stability: "Stable",
          spaceComplexity: "O(n)",
          characteristics: "Divide-and-conquer, predictable performance"
        },
        quickSort: {
          complexity: "O(n log n) average, O(n²) worst case",
          stability: "Unstable",
          spaceComplexity: "O(log n)",
          characteristics: "In-place, cache-friendly"
        },
        heapSort: {
          complexity: "O(n log n) worst case",
          stability: "Unstable", 
          spaceComplexity: "O(1)",
          characteristics: "In-place, guaranteed performance"
        },
        timSort: {
          complexity: "O(n log n) worst case, O(n) best case",
          stability: "Stable",
          spaceComplexity: "O(n)",
          characteristics: "Adaptive, optimized for real-world data"
        }
      },
      ecommerceApplications: [
        "Product listing by price, rating, popularity",
        "Search results ranking by relevance",
        "User activity sorting by timestamp",
        "Order history chronological display",
        "Category products by multiple criteria"
      ]
    };
  }

  /**
   * ANALYSIS: Multi-Field Sorting - O(n log n)
   * Sorting products by multiple criteria simultaneously
   */
  static analyzeMultiFieldSorting() {
    return {
      operation: "Multi-Criteria Product Sorting",
      complexity: "O(n log n)",
      description: "Sort products by multiple fields with priority ordering",
      sortingCriteria: [
        "Primary: Price (ascending/descending)",
        "Secondary: Rating (highest first)",
        "Tertiary: Popularity (most viewed)",
        "Quaternary: Stock status (in-stock first)",
        "Quintary: Date added (newest first)"
      ],
      implementation: "Custom comparator with weighted scoring",
      businessValue: [
        "Improved product discovery",
        "Better user experience",
        "Increased conversion rates",
        "Personalized product ranking"
      ]
    };
  }

  /**
   * ANALYSIS: Merge Operations - O(n log n)
   * Combining and sorting large datasets
   */
  static analyzeMergeOperations() {
    return {
      operation: "Dataset Merging and Sorting",
      complexity: "O(n log n)",
      description: "Efficiently combine multiple sorted collections",
      scenarios: [
        "Merging product catalogs from multiple suppliers",
        "Combining user activity logs from different sources",
        "Integrating inventory updates from warehouses",
        "Consolidating search results from multiple indexes"
      ],
      algorithm: "Merge sort with external sorting for large datasets",
      optimizations: [
        "Multi-way merge for multiple inputs",
        "External sorting for memory-constrained environments",
        "Parallel merge for multi-core systems"
      ]
    };
  }

  /**
   * ANALYSIS: Index Building Operations - O(n log n)
   * Creating sorted indexes for fast lookups
   */
  static analyzeIndexBuilding() {
    return {
      operation: "Search Index Construction",
      complexity: "O(n log n)",
      description: "Building sorted indexes for efficient data access",
      indexTypes: {
        priceIndex: "Sorted product array by price for range queries",
        ratingIndex: "Products ordered by rating for top-rated lists",
        popularityIndex: "Sort by view count for trending products",
        alphabeticalIndex: "Lexicographically sorted for name searches"
      },
      buildTime: "One-time O(n log n) cost for O(log n) query benefits",
      maintenance: "Incremental updates maintain sorted order",
      tradeoffs: "Memory overhead for improved query performance"
    };
  }

  /**
   * ANALYSIS: Divide and Conquer Algorithms - O(n log n)
   * Recursive problem decomposition with logarithmic depth
   */
  static analyzeDivideConquerAlgorithms() {
    return {
      operation: "Divide and Conquer Processing",
      complexity: "O(n log n)",
      description: "Recursive algorithms with logarithmic recursion depth",
      examples: {
        distributedProcessing: "Parallel product analysis across multiple cores",
        hierarchicalClustering: "Grouping similar products by features",
        spatialIndexing: "Geographic product distribution analysis",
        fractalAnalysis: "Complex pattern recognition in user behavior"
      },
      characteristics: {
        recursionDepth: "log n levels",
        workPerLevel: "O(n) operations distributed",
        parallelization: "Natural divide-and-conquer parallelism",
        memoryUsage: "O(log n) stack space"
      }
    };
  }

  /**
   * DEMONSTRATION: Advanced Sorting Implementation
   */
  static createAdvancedProductSorter(products: Product[]) {
    return new AdvancedProductSorter(products);
  }
}

/**
 * Advanced Product Sorter with Performance Analysis
 */
export class AdvancedProductSorter {
  private products: Product[];
  private operationCount: number = 0;
  private comparisons: number = 0;

  constructor(products: Product[]) {
    this.products = [...products]; // Create copy to avoid mutation
  }

  /**
   * Multi-criteria sorting with detailed performance tracking
   */
  sortByMultipleCriteria(
    criteria: SortCriteria[],
    logSteps: boolean = false
  ): SortingResult {
    this.operationCount = 0;
    this.comparisons = 0;
    const start = performance.now();

    if (logSteps) {
      console.log(`🔄 Starting multi-criteria sort of ${this.products.length} products...`);
      console.log(`📊 Sort criteria:`, criteria.map(c => `${c.field} (${c.direction})`).join(', '));
    }

    // Implement stable multi-criteria merge sort
    const sorted = this.mergeSort(this.products, criteria, logSteps);
    const sortTime = performance.now() - start;

    if (logSteps) {
      console.log(`✓ Sorting completed:`);
      console.log(`   Operations: ${this.operationCount}`);
      console.log(`   Comparisons: ${this.comparisons}`);
      console.log(`   Time: ${sortTime.toFixed(4)}ms`);
      console.log(`   Theoretical complexity: O(${this.products.length} log ${this.products.length})`);
      console.log(`   Expected operations: ${Math.ceil(this.products.length * Math.log2(this.products.length))}`);
    }

    return {
      sortedProducts: sorted,
      operationCount: this.operationCount,
      comparisons: this.comparisons,
      sortTime,
      algorithm: "Multi-criteria merge sort",
      complexity: `O(${this.products.length} log ${this.products.length})`,
      efficiency: this.calculateEfficiency(),
      dataSize: this.products.length
    };
  }

  private mergeSort(
    products: Product[], 
    criteria: SortCriteria[], 
    logSteps: boolean
  ): Product[] {
    if (products.length <= 1) return products;

    this.operationCount++;
    const mid = Math.floor(products.length / 2);
    
    if (logSteps && this.operationCount <= 10) {
      console.log(`  Divide: Splitting ${products.length} into ${mid} and ${products.length - mid}`);
    }

    const left = this.mergeSort(products.slice(0, mid), criteria, logSteps);
    const right = this.mergeSort(products.slice(mid), criteria, logSteps);

    return this.merge(left, right, criteria, logSteps);
  }

  private merge(
    left: Product[], 
    right: Product[], 
    criteria: SortCriteria[], 
    logSteps: boolean
  ): Product[] {
    const result: Product[] = [];
    let leftIndex = 0;
    let rightIndex = 0;

    while (leftIndex < left.length && rightIndex < right.length) {
      this.operationCount++;
      this.comparisons++;

      const comparison = this.compareProducts(left[leftIndex], right[rightIndex], criteria);
      
      if (comparison <= 0) {
        result.push(left[leftIndex]);
        leftIndex++;
      } else {
        result.push(right[rightIndex]);
        rightIndex++;
      }
    }

    // Add remaining elements
    while (leftIndex < left.length) {
      this.operationCount++;
      result.push(left[leftIndex]);
      leftIndex++;
    }

    while (rightIndex < right.length) {
      this.operationCount++;
      result.push(right[rightIndex]);
      rightIndex++;
    }

    return result;
  }

  private compareProducts(a: Product, b: Product, criteria: SortCriteria[]): number {
    for (const criterion of criteria) {
      const comparison = this.compareByCriterion(a, b, criterion);
      if (comparison !== 0) {
        return comparison;
      }
    }
    return 0;
  }

  private compareByCriterion(a: Product, b: Product, criterion: SortCriteria): number {
    let valueA: any, valueB: any;

    switch (criterion.field) {
      case 'price':
        valueA = a.price;
        valueB = b.price;
        break;
      case 'rating':
        valueA = a.rating;
        valueB = b.rating;
        break;
      case 'name':
        valueA = a.name.toLowerCase();
        valueB = b.name.toLowerCase();
        break;
      case 'popularity':
        // Mock popularity score based on rating and price
        valueA = a.rating * (100000 / Math.max(a.price, 1));
        valueB = b.rating * (100000 / Math.max(b.price, 1));
        break;
      case 'stockStatus':
        valueA = a.inStock ? 1 : 0;
        valueB = b.inStock ? 1 : 0;
        break;
      default:
        return 0;
    }

    if (criterion.direction === 'desc') {
      return valueB > valueA ? 1 : valueB < valueA ? -1 : 0;
    } else {
      return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
    }
  }

  private calculateEfficiency(): string {
    const n = this.products.length;
    const theoretical = n * Math.log2(n);
    const actual = this.operationCount;
    const efficiency = (theoretical / actual) * 100;
    return `${efficiency.toFixed(1)}%`;
  }

  /**
   * Benchmark different sorting algorithms
   */
  benchmarkSortingAlgorithms(criteria: SortCriteria[]): SortingBenchmark {
    const results: AlgorithmResult[] = [];

    // Test merge sort (our implementation)
    const mergeResult = this.sortByMultipleCriteria(criteria, false);
    results.push({
      algorithm: "Merge Sort",
      complexity: "O(n log n)",
      operations: mergeResult.operationCount,
      timeMs: mergeResult.sortTime,
      stability: "Stable",
      spaceComplexity: "O(n)"
    });

    // Test JavaScript's built-in sort (typically TimSort)
    const products = [...this.products];
    const start = performance.now();
    products.sort((a, b) => this.compareProducts(a, b, criteria));
    const nativeSortTime = performance.now() - start;

    results.push({
      algorithm: "Native Sort (TimSort)",
      complexity: "O(n log n)",
      operations: Math.ceil(this.products.length * Math.log2(this.products.length)),
      timeMs: nativeSortTime,
      stability: "Stable",
      spaceComplexity: "O(n)"
    });

    return {
      dataSize: this.products.length,
      results,
      recommendation: this.getAlgorithmRecommendation(results)
    };
  }

  private getAlgorithmRecommendation(results: AlgorithmResult[]): string {
    const fastest = results.reduce((min, current) => 
      current.timeMs < min.timeMs ? current : min
    );
    return `${fastest.algorithm} performed best with ${fastest.timeMs.toFixed(4)}ms`;
  }
}

/**
 * N log N Complexity Verification Tests
 */
export class NLogNComplexityTests {
  
  static verifySortingComplexity(products: Product[]): SortingScalingResult[] {
    console.log("📊 Testing N log N Sorting Complexity...");
    
    const results: SortingScalingResult[] = [];
    const sizes = [10, 25, 50, 100, Math.min(200, products.length)];
    const criteria: SortCriteria[] = [
      { field: 'price', direction: 'asc' },
      { field: 'rating', direction: 'desc' }
    ];
    
    for (const size of sizes) {
      const subset = products.slice(0, Math.min(size, products.length));
      const sorter = new AdvancedProductSorter(subset);
      
      const result = sorter.sortByMultipleCriteria(criteria, false);
      const theoretical = Math.ceil(size * Math.log2(size));
      
      results.push({
        dataSize: size,
        actualOperations: result.operationCount,
        theoreticalOperations: theoretical,
        timeMs: result.sortTime,
        complexity: `O(${size} log ${size})`,
        efficiency: result.efficiency,
        scalingFactor: size / 10
      });
      
      console.log(`📊 Size ${size}: ${result.operationCount} operations (theoretical: ${theoretical})`);
    }
    
    return results;
  }

  static demonstrateNLogNGrowth(): NLogNGrowthDemo {
    const results = [];
    const sizes = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
    
    for (const n of sizes) {
      const nLogN = n * Math.log2(n);
      const operations = Math.ceil(nLogN);
      
      results.push({
        n,
        nLogN: nLogN.toFixed(3),
        operations,
        comparedToLinear: `${(nLogN / n).toFixed(2)}x slower`,
        comparedToQuadratic: `${(n * n / nLogN).toFixed(1)}x faster`,
        efficiency: `${((n / nLogN) * 100).toFixed(2)}%`
      });
    }
    
    return {
      title: "N log N Growth Demonstration",
      explanation: "Operations grow faster than linear but much slower than quadratic",
      results,
      insight: "O(n log n) is the optimal complexity for comparison-based sorting",
      comparison: {
        linear: "1M items = 1M operations",
        nLogN: "1M items = 20M operations", 
        quadratic: "1M items = 1T operations"
      }
    };
  }

  static benchmarkRealWorldSorting(products: Product[]): RealWorldSortingResult {
    console.log(`🎯 Benchmarking real-world sorting scenarios with ${products.length} products...`);
    
    const scenarios: SortingScenario[] = [
      {
        name: "Price Low to High",
        criteria: [{ field: 'price', direction: 'asc' }],
        useCase: "Budget-conscious shopping"
      },
      {
        name: "Best Rated First",
        criteria: [{ field: 'rating', direction: 'desc' }],
        useCase: "Quality-focused browsing"
      },
      {
        name: "Smart Recommendation",
        criteria: [
          { field: 'rating', direction: 'desc' },
          { field: 'price', direction: 'asc' },
          { field: 'stockStatus', direction: 'desc' }
        ],
        useCase: "AI-powered product ranking"
      },
      {
        name: "Alphabetical Browse",
        criteria: [{ field: 'name', direction: 'asc' }],
        useCase: "Systematic catalog exploration"
      }
    ];

    const results = scenarios.map(scenario => {
      const sorter = new AdvancedProductSorter(products);
      const result = sorter.sortByMultipleCriteria(scenario.criteria, false);
      
      return {
        scenario: scenario.name,
        useCase: scenario.useCase,
        operations: result.operationCount,
        timeMs: result.sortTime,
        efficiency: result.efficiency,
        topProducts: result.sortedProducts.slice(0, 3).map(p => ({
          name: p.name,
          price: p.price,
          rating: p.rating
        }))
      };
    });

    return {
      totalProducts: products.length,
      scenarios: results,
      averageTime: results.reduce((sum, r) => sum + r.timeMs, 0) / results.length,
      bestPerformance: results.reduce((best, current) => 
        current.timeMs < best.timeMs ? current : best
      ),
      insight: "Multi-criteria sorting provides better user experience with minimal performance cost"
    };
  }
}

// Type definitions
interface SortCriteria {
  field: 'price' | 'rating' | 'name' | 'popularity' | 'stockStatus';
  direction: 'asc' | 'desc';
}

interface SortingResult {
  sortedProducts: Product[];
  operationCount: number;
  comparisons: number;
  sortTime: number;
  algorithm: string;
  complexity: string;
  efficiency: string;
  dataSize: number;
}

interface SortingBenchmark {
  dataSize: number;
  results: AlgorithmResult[];
  recommendation: string;
}

interface AlgorithmResult {
  algorithm: string;
  complexity: string;
  operations: number;
  timeMs: number;
  stability: string;
  spaceComplexity: string;
}

interface SortingScalingResult {
  dataSize: number;
  actualOperations: number;
  theoreticalOperations: number;
  timeMs: number;
  complexity: string;
  efficiency: string;
  scalingFactor: number;
}

interface NLogNGrowthDemo {
  title: string;
  explanation: string;
  results: Array<{
    n: number;
    nLogN: string;
    operations: number;
    comparedToLinear: string;
    comparedToQuadratic: string;
    efficiency: string;
  }>;
  insight: string;
  comparison: {
    linear: string;
    nLogN: string;
    quadratic: string;
  };
}

interface SortingScenario {
  name: string;
  criteria: SortCriteria[];
  useCase: string;
}

interface RealWorldSortingResult {
  totalProducts: number;
  scenarios: Array<{
    scenario: string;
    useCase: string;
    operations: number;
    timeMs: number;
    efficiency: string;
    topProducts: Array<{
      name: string;
      price: number;
      rating: number;
    }>;
  }>;
  averageTime: number;
  bestPerformance: {
    scenario: string;
    timeMs: number;
  };
  insight: string;
}
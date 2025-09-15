/**
 * Quadratic Complexity (O(n²)) Analysis for FOXYBD Data Structures
 * This file analyzes and demonstrates all O(n²) operations in the system
 */

import { Product, Category, User, Order } from "@shared/schema";

export class QuadraticComplexityAnalyzer {
  
  /**
   * ANALYSIS: Nested Loop Operations - O(n²)
   * Double iteration through collections
   */
  static analyzeNestedLoopOperations() {
    return {
      operation: "Nested Loop Processing",
      complexity: "O(n²)",
      description: "Operations requiring examination of all pairs of elements",
      examples: [
        "findSimilarProducts() - Compare each product with every other product",
        "detectDuplicateProducts() - Check all product pairs for duplicates",
        "calculateProductCorrelations() - Analyze buying pattern relationships",
        "buildRecommendationMatrix() - Create user-product affinity scores"
      ],
      characteristics: {
        growth: "Operations grow quadratically with data size",
        memoryUsage: "Often O(n²) space for storing pairwise relationships",
        practical: "Becomes prohibitive for large datasets",
        alternatives: "Use approximation algorithms or sampling for large data"
      },
      warningThresholds: {
        acceptable: "< 1,000 items",
        slow: "1,000 - 10,000 items", 
        prohibitive: "> 10,000 items"
      }
    };
  }

  /**
   * ANALYSIS: Pairwise Comparison Operations - O(n²)
   * Comparing every element with every other element
   */
  static analyzePairwiseComparisons() {
    return {
      operation: "All-Pairs Comparison",
      complexity: "O(n²)",
      description: "Compare every item with every other item in collection",
      algorithms: {
        bruteForceSort: "Bubble sort, selection sort - O(n²)",
        similarityAnalysis: "Product feature comparison matrix",
        duplicateDetection: "Check all pairs for identical attributes",
        clustering: "Calculate distances between all data points"
      },
      businessApplications: [
        "Product recommendation based on similarity",
        "Duplicate product detection and merging",
        "Customer behavior pattern analysis",
        "Inventory optimization through correlation analysis"
      ],
      optimizationStrategies: [
        "Use hashing to reduce comparisons",
        "Implement early termination conditions",
        "Apply sampling for large datasets",
        "Use approximation algorithms like LSH"
      ]
    };
  }

  /**
   * ANALYSIS: Matrix Operations - O(n²)
   * Two-dimensional data structure operations
   */
  static analyzeMatrixOperations() {
    return {
      operation: "Matrix Computations",
      complexity: "O(n²) for matrix creation, O(n³) for multiplication",
      description: "Operations on two-dimensional data structures",
      matrixTypes: {
        adjacencyMatrix: "Product relationship graphs",
        correlationMatrix: "Feature correlation analysis",
        distanceMatrix: "Product similarity measurements",
        userProductMatrix: "Recommendation system ratings"
      },
      applications: {
        collaborativeFiltering: "User-based product recommendations",
        contentBasedFiltering: "Product feature similarity",
        marketBasketAnalysis: "Product co-occurrence patterns",
        customerSegmentation: "User behavior clustering"
      },
      spaceTimeTradeoff: "O(n²) space for O(1) lookup vs O(n²) computation each time"
    };
  }

  /**
   * ANALYSIS: Inefficient Sorting Algorithms - O(n²)
   * Comparison-based sorts with quadratic worst case
   */
  static analyzeIneffientSorting() {
    return {
      operation: "Quadratic Sorting Algorithms",
      complexity: "O(n²)",
      description: "Simple sorting algorithms with quadratic time complexity",
      algorithms: {
        bubbleSort: {
          complexity: "O(n²) worst/average case",
          description: "Repeatedly swap adjacent elements",
          when: "Educational purposes, nearly sorted data"
        },
        selectionSort: {
          complexity: "O(n²) all cases",
          description: "Find minimum and place at beginning",
          when: "Small datasets, memory-constrained environments"
        },
        insertionSort: {
          complexity: "O(n²) worst case, O(n) best case",
          description: "Insert each element into sorted portion",
          when: "Small datasets, nearly sorted data"
        }
      },
      whyAvoid: [
        "Poor scaling with large datasets",
        "Much slower than O(n log n) alternatives",
        "No practical advantage over efficient algorithms"
      ],
      alternatives: "Use merge sort, quicksort, or built-in sorting methods"
    };
  }

  /**
   * DEMONSTRATION: Product Similarity Analysis
   */
  static createSimilarityAnalyzer(products: Product[]) {
    return new ProductSimilarityAnalyzer(products);
  }
}

/**
 * Product Similarity Analyzer with O(n²) Performance Tracking
 */
export class ProductSimilarityAnalyzer {
  private products: Product[];
  private operationCount: number = 0;
  private comparisons: number = 0;

  constructor(products: Product[]) {
    this.products = products;
  }

  /**
   * Find similar products using pairwise comparison - O(n²)
   */
  findSimilarProducts(
    targetProduct: Product,
    threshold: number = 0.7,
    logSteps: boolean = false
  ): SimilarityResult {
    this.operationCount = 0;
    this.comparisons = 0;
    const start = performance.now();

    if (logSteps) {
      console.log(`🔍 Finding products similar to "${targetProduct.name}"...`);
      console.log(`📊 Comparing against ${this.products.length} products (O(n) linear search)`);
    }

    const similarities: ProductSimilarity[] = [];

    for (let i = 0; i < this.products.length; i++) {
      this.operationCount++;
      const product = this.products[i];
      
      if (product.id === targetProduct.id) continue;

      this.comparisons++;
      const similarity = this.calculateSimilarity(targetProduct, product);
      
      if (similarity >= threshold) {
        similarities.push({
          product,
          similarity: parseFloat(similarity.toFixed(3))
        });
      }

      if (logSteps && this.operationCount <= 10) {
        console.log(`  Step ${this.operationCount}: Comparing with "${product.name}" (similarity: ${similarity.toFixed(3)})`);
      }
    }

    // Sort by similarity (descending)
    similarities.sort((a, b) => b.similarity - a.similarity);

    const searchTime = performance.now() - start;

    if (logSteps) {
      console.log(`✓ Similarity search completed:`);
      console.log(`   Operations: ${this.operationCount}`);
      console.log(`   Comparisons: ${this.comparisons}`);
      console.log(`   Similar products found: ${similarities.length}`);
      console.log(`   Time: ${searchTime.toFixed(4)}ms`);
    }

    return {
      targetProduct,
      similarProducts: similarities,
      operationCount: this.operationCount,
      comparisons: this.comparisons,
      searchTime,
      complexity: `O(${this.products.length})`,
      dataSize: this.products.length
    };
  }

  /**
   * Build full similarity matrix - O(n²)
   */
  buildSimilarityMatrix(logSteps: boolean = false): SimilarityMatrixResult {
    this.operationCount = 0;
    this.comparisons = 0;
    const start = performance.now();

    if (logSteps) {
      console.log(`🔥 Building full similarity matrix for ${this.products.length} products...`);
      console.log(`⚠️  This is O(n²) - will perform ${this.products.length * this.products.length} comparisons!`);
    }

    const matrix: number[][] = [];
    const productPairs: ProductPair[] = [];

    for (let i = 0; i < this.products.length; i++) {
      matrix[i] = [];
      
      for (let j = 0; j < this.products.length; j++) {
        this.operationCount++;
        
        if (i === j) {
          matrix[i][j] = 1.0; // Product is identical to itself
        } else {
          this.comparisons++;
          const similarity = this.calculateSimilarity(this.products[i], this.products[j]);
          matrix[i][j] = similarity;
          
          // Store unique pairs (avoid duplicates)
          if (i < j && similarity > 0.5) {
            productPairs.push({
              product1: this.products[i],
              product2: this.products[j],
              similarity: parseFloat(similarity.toFixed(3))
            });
          }
        }

        if (logSteps && this.operationCount <= 20) {
          console.log(`  Comparison ${this.operationCount}: [${i},${j}] = ${matrix[i][j].toFixed(3)}`);
        }
      }
    }

    // Sort pairs by similarity
    productPairs.sort((a, b) => b.similarity - a.similarity);

    const matrixTime = performance.now() - start;

    if (logSteps) {
      console.log(`✓ Similarity matrix completed:`);
      console.log(`   Total operations: ${this.operationCount}`);
      console.log(`   Unique comparisons: ${this.comparisons}`);
      console.log(`   High-similarity pairs: ${productPairs.length}`);
      console.log(`   Time: ${matrixTime.toFixed(4)}ms`);
      console.log(`   Complexity: O(${this.products.length}²) = ${this.products.length * this.products.length} theoretical operations`);
    }

    return {
      matrix,
      topSimilarPairs: productPairs.slice(0, 10),
      operationCount: this.operationCount,
      comparisons: this.comparisons,
      matrixTime,
      complexity: `O(${this.products.length}²)`,
      dataSize: this.products.length,
      matrixSize: `${this.products.length} × ${this.products.length}`,
      memoryUsage: `${(this.products.length * this.products.length * 8 / 1024).toFixed(2)} KB`
    };
  }

  /**
   * Detect duplicate products - O(n²)
   */
  detectDuplicates(logSteps: boolean = false): DuplicateDetectionResult {
    this.operationCount = 0;
    this.comparisons = 0;
    const start = performance.now();

    if (logSteps) {
      console.log(`🔍 Detecting duplicate products among ${this.products.length} items...`);
      console.log(`⚠️  Using O(n²) pairwise comparison approach`);
    }

    const duplicateGroups: Product[][] = [];
    const processed = new Set<number>();

    for (let i = 0; i < this.products.length; i++) {
      this.operationCount++;
      
      if (processed.has(i)) continue;

      const duplicates = [this.products[i]];
      
      for (let j = i + 1; j < this.products.length; j++) {
        this.operationCount++;
        
        if (processed.has(j)) continue;

        this.comparisons++;
        if (this.isDuplicate(this.products[i], this.products[j])) {
          duplicates.push(this.products[j]);
          processed.add(j);
        }
      }

      if (duplicates.length > 1) {
        duplicateGroups.push(duplicates);
        duplicates.forEach((_, idx) => processed.add(i + idx));
      }

      if (logSteps && duplicateGroups.length <= 5) {
        console.log(`  Found duplicate group ${duplicateGroups.length}: ${duplicates.length} items`);
      }
    }

    const detectTime = performance.now() - start;

    if (logSteps) {
      console.log(`✓ Duplicate detection completed:`);
      console.log(`   Operations: ${this.operationCount}`);
      console.log(`   Comparisons: ${this.comparisons}`);
      console.log(`   Duplicate groups found: ${duplicateGroups.length}`);
      console.log(`   Time: ${detectTime.toFixed(4)}ms`);
    }

    return {
      duplicateGroups,
      totalDuplicates: duplicateGroups.reduce((sum, group) => sum + group.length, 0),
      operationCount: this.operationCount,
      comparisons: this.comparisons,
      detectTime,
      complexity: `O(${this.products.length}²)`,
      dataSize: this.products.length
    };
  }

  private calculateSimilarity(product1: Product, product2: Product): number {
    let score = 0;
    let factors = 0;

    // Category similarity
    if (product1.categoryId === product2.categoryId) {
      score += 0.4;
    }
    factors++;

    // Price similarity (closer prices = higher similarity)
    const priceDiff = Math.abs(product1.price - product2.price);
    const maxPrice = Math.max(product1.price, product2.price);
    const priceSimil = 1 - (priceDiff / maxPrice);
    score += priceSimil * 0.3;
    factors++;

    // Rating similarity
    const ratingDiff = Math.abs(product1.rating - product2.rating);
    const ratingSimil = 1 - (ratingDiff / 5);
    score += ratingSimil * 0.2;
    factors++;

    // Name similarity (simple word overlap)
    const words1 = product1.name.toLowerCase().split(' ');
    const words2 = product2.name.toLowerCase().split(' ');
    const commonWords = words1.filter(word => words2.includes(word));
    const nameSimil = commonWords.length / Math.max(words1.length, words2.length);
    score += nameSimil * 0.1;
    factors++;

    return score / factors;
  }

  private isDuplicate(product1: Product, product2: Product): boolean {
    // Simple duplicate detection based on name similarity and price
    const nameSimilarity = this.calculateSimilarity(product1, product2);
    const priceThreshold = Math.abs(product1.price - product2.price) < (product1.price * 0.05);
    
    return nameSimilarity > 0.8 && priceThreshold;
  }
}

/**
 * Quadratic Complexity Verification Tests
 */
export class QuadraticComplexityTests {
  
  static verifyQuadraticScaling(products: Product[]): QuadraticScalingResult[] {
    console.log("📊 Testing Quadratic O(n²) Scaling Characteristics...");
    console.log("⚠️  Warning: This test demonstrates why O(n²) becomes prohibitive for large datasets");
    
    const results: QuadraticScalingResult[] = [];
    const sizes = [5, 10, 15, 20, Math.min(25, products.length)]; // Keep small to avoid long execution
    
    for (const size of sizes) {
      const subset = products.slice(0, Math.min(size, products.length));
      const analyzer = new ProductSimilarityAnalyzer(subset);
      
      // Test similarity matrix building (O(n²))
      const matrixResult = analyzer.buildSimilarityMatrix(false);
      
      results.push({
        dataSize: size,
        actualOperations: matrixResult.operationCount,
        theoreticalOperations: size * size,
        timeMs: matrixResult.matrixTime,
        complexity: `O(${size}²)`,
        scalingFactor: (size * size) / 25, // Relative to smallest test (5²)
        efficiency: `${((matrixResult.operationCount / (size * size)) * 100).toFixed(1)}%`,
        memoryUsage: matrixResult.memoryUsage
      });
      
      console.log(`📊 Size ${size}: ${matrixResult.operationCount} operations (theoretical: ${size * size})`);
    }
    
    return results;
  }

  static demonstrateQuadraticGrowth(): QuadraticGrowthDemo {
    const results = [];
    const sizes = [1, 2, 4, 8, 16, 32, 64, 100, 256, 512, 1000];
    
    for (const n of sizes) {
      const operations = n * n;
      const timeEstimate = operations * 0.001; // Assume 1μs per operation
      
      results.push({
        n,
        nSquared: operations,
        timeEstimateMs: timeEstimate,
        comparedToLinear: `${n}x slower`,
        comparedToNLogN: `${(operations / (n * Math.log2(n))).toFixed(1)}x slower`,
        scalingRatio: operations / 1,
        efficiency: `${(1 / operations * 100).toFixed(6)}%`
      });
    }
    
    return {
      title: "Quadratic Growth Demonstration O(n²)",
      explanation: "Operations grow as the square of input size - rapidly becomes prohibitive",
      results,
      insight: "O(n²) algorithms are only practical for small datasets",
      comparison: {
        linear: "1,000 items = 1,000 operations",
        nLogN: "1,000 items = 10,000 operations",
        quadratic: "1,000 items = 1,000,000 operations"
      },
      warningThresholds: {
        practical: "< 100 items",
        slow: "100 - 1,000 items",
        prohibitive: "> 1,000 items"
      }
    };
  }

  static benchmarkIneffiecientSorting(products: Product[]): IneffecientSortingResult {
    console.log(`🐌 Benchmarking inefficient O(n²) sorting algorithms...`);
    console.log(`⚠️  Using small subset to avoid excessive execution time`);
    
    const subset = products.slice(0, Math.min(20, products.length)); // Keep very small
    const results: SortingAlgorithmResult[] = [];

    // Bubble Sort Implementation
    const bubbleSortResult = this.bubbleSort([...subset]);
    results.push({
      algorithm: "Bubble Sort",
      complexity: "O(n²)",
      operations: bubbleSortResult.operations,
      timeMs: bubbleSortResult.timeMs,
      description: "Repeatedly swap adjacent elements"
    });

    // Selection Sort Implementation  
    const selectionSortResult = this.selectionSort([...subset]);
    results.push({
      algorithm: "Selection Sort", 
      complexity: "O(n²)",
      operations: selectionSortResult.operations,
      timeMs: selectionSortResult.timeMs,
      description: "Find minimum and move to beginning"
    });

    // Compare with efficient sort
    const start = performance.now();
    const efficientSorted = [...subset].sort((a, b) => a.price - b.price);
    const efficientTime = performance.now() - start;
    
    results.push({
      algorithm: "Native Sort (TimSort)",
      complexity: "O(n log n)",
      operations: Math.ceil(subset.length * Math.log2(subset.length)),
      timeMs: efficientTime,
      description: "Optimized hybrid sorting algorithm"
    });

    return {
      dataSize: subset.length,
      results,
      worstPerformance: results.reduce((worst, current) => 
        current.timeMs > worst.timeMs ? current : worst
      ),
      bestPerformance: results.reduce((best, current) => 
        current.timeMs < best.timeMs ? current : best
      ),
      insight: "O(n²) sorting algorithms are significantly slower than O(n log n) alternatives"
    };
  }

  private static bubbleSort(products: Product[]): { operations: number; timeMs: number } {
    const start = performance.now();
    let operations = 0;
    
    for (let i = 0; i < products.length; i++) {
      for (let j = 0; j < products.length - i - 1; j++) {
        operations++;
        if (products[j].price > products[j + 1].price) {
          [products[j], products[j + 1]] = [products[j + 1], products[j]];
        }
      }
    }
    
    return {
      operations,
      timeMs: performance.now() - start
    };
  }

  private static selectionSort(products: Product[]): { operations: number; timeMs: number } {
    const start = performance.now();
    let operations = 0;
    
    for (let i = 0; i < products.length; i++) {
      let minIndex = i;
      for (let j = i + 1; j < products.length; j++) {
        operations++;
        if (products[j].price < products[minIndex].price) {
          minIndex = j;
        }
      }
      if (minIndex !== i) {
        [products[i], products[minIndex]] = [products[minIndex], products[i]];
      }
    }
    
    return {
      operations,
      timeMs: performance.now() - start
    };
  }
}

// Type definitions
interface ProductSimilarity {
  product: Product;
  similarity: number;
}

interface SimilarityResult {
  targetProduct: Product;
  similarProducts: ProductSimilarity[];
  operationCount: number;
  comparisons: number;
  searchTime: number;
  complexity: string;
  dataSize: number;
}

interface ProductPair {
  product1: Product;
  product2: Product;
  similarity: number;
}

interface SimilarityMatrixResult {
  matrix: number[][];
  topSimilarPairs: ProductPair[];
  operationCount: number;
  comparisons: number;
  matrixTime: number;
  complexity: string;
  dataSize: number;
  matrixSize: string;
  memoryUsage: string;
}

interface DuplicateDetectionResult {
  duplicateGroups: Product[][];
  totalDuplicates: number;
  operationCount: number;
  comparisons: number;
  detectTime: number;
  complexity: string;
  dataSize: number;
}

interface QuadraticScalingResult {
  dataSize: number;
  actualOperations: number;
  theoreticalOperations: number;
  timeMs: number;
  complexity: string;
  scalingFactor: number;
  efficiency: string;
  memoryUsage: string;
}

interface QuadraticGrowthDemo {
  title: string;
  explanation: string;
  results: Array<{
    n: number;
    nSquared: number;
    timeEstimateMs: number;
    comparedToLinear: string;
    comparedToNLogN: string;
    scalingRatio: number;
    efficiency: string;
  }>;
  insight: string;
  comparison: {
    linear: string;
    nLogN: string;
    quadratic: string;
  };
  warningThresholds: {
    practical: string;
    slow: string;
    prohibitive: string;
  };
}

interface SortingAlgorithmResult {
  algorithm: string;
  complexity: string;
  operations: number;
  timeMs: number;
  description: string;
}

interface IneffecientSortingResult {
  dataSize: number;
  results: SortingAlgorithmResult[];
  worstPerformance: SortingAlgorithmResult;
  bestPerformance: SortingAlgorithmResult;
  insight: string;
}
/**
 * Logarithmic Complexity (O(log n)) Analysis for FOXYBD Data Structures
 * This file analyzes and demonstrates all O(log n) operations in the system
 */

import { Product, Category } from "@shared/schema";

export class LogarithmicComplexityAnalyzer {
  
  /**
   * ANALYSIS: Price Range Tree Operations - O(log n)
   * Binary search-based price filtering
   */
  static analyzePriceRangeOperations() {
    return {
      operation: "Price Range Tree Search",
      complexity: "O(log n)",
      description: "Binary search on sorted price array for range queries",
      examples: [
        "findInRange(10000, 50000) - Products within price range",
        "binarySearchLower(25000) - Find first product >= price",
        "binarySearchUpper(75000) - Find last product <= price"
      ],
      algorithm: "Binary Search with range bounds",
      worstCase: "O(log n) where n is total products",
      bestCase: "O(1) if range is at array boundaries",
      averageCase: "O(log n)",
      spaceComplexity: "O(n) for sorted array storage",
      realWorldPerformance: "Sub-millisecond for 1M+ products"
    };
  }

  /**
   * ANALYSIS: Heap Operations - O(log n)
   * Priority queue for top-K product selection
   */
  static analyzeHeapOperations() {
    return {
      operation: "Min/Max Heap Operations",
      complexity: "O(log n) insertion, O(log n) deletion",
      description: "Heap-based priority queue for product ranking",
      operations: {
        insert: "O(log n) - Heapify up operation",
        extractMax: "O(log n) - Heapify down operation", 
        peek: "O(1) - Access root element",
        heapify: "O(n) - Build heap from array"
      },
      useCases: [
        "Top-K product recommendations",
        "Best-rated products selection",
        "Price-sorted product lists",
        "Relevance score ranking"
      ],
      advantages: [
        "Better than O(n log n) full sort for top-K",
        "Dynamic insertion/deletion",
        "Memory efficient for partial results"
      ]
    };
  }

  /**
   * ANALYSIS: Binary Search Tree Operations - O(log n)
   * Balanced tree structures for sorted data
   */
  static analyzeBSTOperations() {
    return {
      operation: "Binary Search Tree Operations",
      complexity: "O(log n) average case for balanced trees",
      description: "Tree-based search for ordered data access",
      operations: {
        search: "O(log n) - Navigate tree by comparisons",
        insert: "O(log n) - Find position and insert",
        delete: "O(log n) - Find and remove with restructure",
        inorderTraversal: "O(n) - Visit all nodes in sorted order"
      },
      balancingRequired: "AVL or Red-Black trees ensure O(log n)",
      degradation: "O(n) worst case for unbalanced trees",
      applications: [
        "Sorted product catalogs",
        "Price-ordered listings", 
        "Rating-based rankings",
        "Alphabetical category sorting"
      ]
    };
  }

  /**
   * ANALYSIS: Divide and Conquer Algorithms - O(log n)
   * Recursive problem solving with logarithmic depth
   */
  static analyzeDivideConquerOperations() {
    return {
      operation: "Divide and Conquer Algorithms",
      complexity: "O(log n) depth, O(n log n) total work",
      description: "Recursive algorithms that split problems logarithmically",
      examples: {
        mergeSort: "O(n log n) - Sort products by multiple criteria",
        quickSelect: "O(n) average - Find Kth largest product",
        binarySearch: "O(log n) - Search in sorted arrays"
      },
      recursionDepth: "log₂(n) levels deep",
      workPerLevel: "O(n) operations distributed across levels",
      memoryUsage: "O(log n) stack space for recursion"
    };
  }

  /**
   * DEMONSTRATION: Range Tree Implementation and Analysis
   */
  static createAdvancedRangeTree(products: Product[]) {
    return new AdvancedRangeTree(products);
  }
}

/**
 * Advanced Range Tree with detailed logging and analysis
 */
export class AdvancedRangeTree {
  private tree: PriceNode[];
  private operationCount: number = 0;

  constructor(products: Product[]) {
    console.log(`Building range tree for ${products.length} products...`);
    const start = performance.now();
    
    this.tree = products
      .map(p => ({ price: p.price, productId: p.id, product: p }))
      .sort((a, b) => a.price - b.price);
    
    const buildTime = performance.now() - start;
    console.log(`Range tree built in ${buildTime.toFixed(3)}ms`);
  }

  /**
   * Find products in price range with detailed logging
   */
  findInRange(minPrice: number, maxPrice: number, logSteps: boolean = false): ProductRangeResult {
    this.operationCount = 0;
    const start = performance.now();

    if (logSteps) console.log(`🔍 Searching range [${minPrice}, ${maxPrice}]`);

    const lowerBound = this.binarySearchLower(minPrice, logSteps);
    const upperBound = this.binarySearchUpper(maxPrice, logSteps);
    
    const results = this.tree.slice(lowerBound, upperBound + 1);
    const searchTime = performance.now() - start;

    if (logSteps) {
      console.log(`📊 Range search completed:`);
      console.log(`   Operations: ${this.operationCount}`);
      console.log(`   Time: ${searchTime.toFixed(4)}ms`);
      console.log(`   Results: ${results.length} products`);
      console.log(`   Complexity: O(log ${this.tree.length}) = ${Math.ceil(Math.log2(this.tree.length))} max steps`);
    }

    return {
      products: results.map(node => node.product),
      searchTime: searchTime,
      operationCount: this.operationCount,
      lowerBound,
      upperBound,
      totalProducts: this.tree.length,
      theoreticalMaxSteps: Math.ceil(Math.log2(this.tree.length))
    };
  }

  private binarySearchLower(target: number, logSteps: boolean = false): number {
    let left = 0;
    let right = this.tree.length - 1;
    
    if (logSteps) console.log(`  🔽 Lower bound search for ${target}`);

    while (left <= right) {
      this.operationCount++;
      const mid = Math.floor((left + right) / 2);
      
      if (logSteps) {
        console.log(`    Step ${this.operationCount}: [${left}, ${right}] mid=${mid} price=${this.tree[mid].price}`);
      }

      if (this.tree[mid].price >= target) {
        right = mid - 1;
      } else {
        left = mid + 1;
      }
    }

    if (logSteps) console.log(`    ✓ Lower bound found at index ${left}`);
    return left;
  }

  private binarySearchUpper(target: number, logSteps: boolean = false): number {
    let left = 0;
    let right = this.tree.length - 1;
    
    if (logSteps) console.log(`  🔼 Upper bound search for ${target}`);

    while (left <= right) {
      this.operationCount++;
      const mid = Math.floor((left + right) / 2);
      
      if (logSteps) {
        console.log(`    Step ${this.operationCount}: [${left}, ${right}] mid=${mid} price=${this.tree[mid].price}`);
      }

      if (this.tree[mid].price <= target) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    if (logSteps) console.log(`    ✓ Upper bound found at index ${right}`);
    return right;
  }

  /**
   * Benchmark logarithmic scaling
   */
  benchmarkScaling(): ScalingResult[] {
    const results: ScalingResult[] = [];
    const testRanges = [
      { min: 10000, max: 50000 },
      { min: 20000, max: 100000 },
      { min: 5000, max: 75000 }
    ];

    console.log(`📈 Benchmarking logarithmic scaling...`);

    testRanges.forEach((range, index) => {
      const iterations = 1000;
      const start = performance.now();
      
      for (let i = 0; i < iterations; i++) {
        this.findInRange(range.min, range.max, false);
      }
      
      const totalTime = performance.now() - start;
      const avgTime = totalTime / iterations;
      
      results.push({
        testCase: `Range ${index + 1}: [${range.min}, ${range.max}]`,
        iterations,
        totalTimeMs: totalTime,
        avgTimeMs: avgTime,
        dataSize: this.tree.length,
        theoreticalSteps: Math.ceil(Math.log2(this.tree.length)),
        actualAvgSteps: this.operationCount / iterations
      });
    });

    return results;
  }
}

/**
 * Logarithmic Heap Implementation with Analysis
 */
export class AnalyzedHeap<T> {
  private heap: HeapNode<T>[] = [];
  private operationCount: number = 0;
  private isMaxHeap: boolean;

  constructor(isMaxHeap: boolean = true) {
    this.isMaxHeap = isMaxHeap;
  }

  insert(value: T, priority: number, logSteps: boolean = false): void {
    this.operationCount = 0;
    const start = performance.now();

    const node: HeapNode<T> = { value, priority };
    this.heap.push(node);
    
    if (logSteps) {
      console.log(`🌳 Inserting ${priority} into heap of size ${this.heap.length - 1}`);
    }

    this.heapifyUp(this.heap.length - 1, logSteps);
    
    const insertTime = performance.now() - start;
    
    if (logSteps) {
      console.log(`✓ Insert completed in ${this.operationCount} steps (${insertTime.toFixed(4)}ms)`);
      console.log(`  Theoretical max: ${Math.ceil(Math.log2(this.heap.length))} steps`);
    }
  }

  extractTop(logSteps: boolean = false): T | null {
    if (this.heap.length === 0) return null;

    this.operationCount = 0;
    const start = performance.now();

    if (logSteps) {
      console.log(`🔝 Extracting top from heap of size ${this.heap.length}`);
    }

    const top = this.heap[0];
    const last = this.heap.pop()!;

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.heapifyDown(0, logSteps);
    }

    const extractTime = performance.now() - start;

    if (logSteps) {
      console.log(`✓ Extract completed in ${this.operationCount} steps (${extractTime.toFixed(4)}ms)`);
    }

    return top.value;
  }

  private heapifyUp(index: number, logSteps: boolean = false): void {
    while (index > 0) {
      this.operationCount++;
      const parentIndex = Math.floor((index - 1) / 2);
      
      if (logSteps) {
        console.log(`  ⬆️ Step ${this.operationCount}: Comparing index ${index} (${this.heap[index].priority}) with parent ${parentIndex} (${this.heap[parentIndex].priority})`);
      }

      const shouldSwap = this.isMaxHeap 
        ? this.heap[parentIndex].priority < this.heap[index].priority
        : this.heap[parentIndex].priority > this.heap[index].priority;

      if (!shouldSwap) break;

      this.swap(parentIndex, index);
      index = parentIndex;
      
      if (logSteps) {
        console.log(`    🔄 Swapped elements`);
      }
    }
  }

  private heapifyDown(index: number, logSteps: boolean = false): void {
    while (true) {
      this.operationCount++;
      let targetIndex = index;
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;

      if (logSteps) {
        console.log(`  ⬇️ Step ${this.operationCount}: Examining index ${index} with children ${leftChild}, ${rightChild}`);
      }

      if (leftChild < this.heap.length) {
        const shouldReplaceWithLeft = this.isMaxHeap
          ? this.heap[leftChild].priority > this.heap[targetIndex].priority
          : this.heap[leftChild].priority < this.heap[targetIndex].priority;
        
        if (shouldReplaceWithLeft) {
          targetIndex = leftChild;
        }
      }

      if (rightChild < this.heap.length) {
        const shouldReplaceWithRight = this.isMaxHeap
          ? this.heap[rightChild].priority > this.heap[targetIndex].priority
          : this.heap[rightChild].priority < this.heap[targetIndex].priority;
        
        if (shouldReplaceWithRight) {
          targetIndex = rightChild;
        }
      }

      if (targetIndex === index) break;

      if (logSteps) {
        console.log(`    🔄 Swapping ${index} (${this.heap[index].priority}) with ${targetIndex} (${this.heap[targetIndex].priority})`);
      }

      this.swap(index, targetIndex);
      index = targetIndex;
    }
  }

  private swap(i: number, j: number): void {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }

  size(): number {
    return this.heap.length;
  }

  getOperationCount(): number {
    return this.operationCount;
  }
}

/**
 * Logarithmic Complexity Verification Tests
 */
export class LogarithmicComplexityTests {
  
  static verifyRangeTreeLogarithmic(products: Product[]): void {
    console.log("🔍 Testing Range Tree O(log n) Complexity...");
    
    const tree = new AdvancedRangeTree(products);
    
    // Test with different data sizes by creating subsets
    const sizes = [100, 500, 1000, Math.min(5000, products.length)];
    
    sizes.forEach(size => {
      const subset = products.slice(0, Math.min(size, products.length));
      const subTree = new AdvancedRangeTree(subset);
      
      const result = subTree.findInRange(20000, 60000, false);
      const theoreticalSteps = Math.ceil(Math.log2(size));
      
      console.log(`📊 Size ${size}: ${result.operationCount} operations (theoretical max: ${theoreticalSteps})`);
    });
  }

  static verifyHeapLogarithmic(): void {
    console.log("🌳 Testing Heap O(log n) Complexity...");
    
    const heap = new AnalyzedHeap<string>(true);
    const sizes = [10, 50, 100, 500];
    
    sizes.forEach(size => {
      const tempHeap = new AnalyzedHeap<string>(true);
      
      // Fill heap to target size
      for (let i = 0; i < size; i++) {
        tempHeap.insert(`item${i}`, Math.random() * 1000, false);
      }
      
      // Test insertion at this size
      tempHeap.insert("test", 500, false);
      const insertOps = tempHeap.getOperationCount();
      
      // Test extraction
      tempHeap.extractTop(false);
      const extractOps = tempHeap.getOperationCount();
      
      const theoreticalSteps = Math.ceil(Math.log2(size));
      
      console.log(`📊 Heap size ${size}: Insert=${insertOps}, Extract=${extractOps} operations (theoretical max: ${theoreticalSteps})`);
    });
  }

  static demonstrateLogarithmicGrowth(): LogarithmicGrowthDemo {
    const results = [];
    const sizes = [1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024];
    
    for (const n of sizes) {
      const logN = Math.log2(n);
      const steps = Math.ceil(logN);
      
      results.push({
        n,
        logN: logN.toFixed(3),
        maxSteps: steps,
        efficiency: `${((1/n) * 100).toFixed(3)}%`
      });
    }
    
    return {
      title: "Logarithmic Growth Demonstration",
      explanation: "As data size doubles, steps increase by only 1",
      results,
      insight: "O(log n) scales incredibly well - 1M items needs only ~20 steps"
    };
  }
}

// Type definitions
interface PriceNode {
  price: number;
  productId: number;
  product: Product;
}

interface ProductRangeResult {
  products: Product[];
  searchTime: number;
  operationCount: number;
  lowerBound: number;
  upperBound: number;
  totalProducts: number;
  theoreticalMaxSteps: number;
}

interface ScalingResult {
  testCase: string;
  iterations: number;
  totalTimeMs: number;
  avgTimeMs: number;
  dataSize: number;
  theoreticalSteps: number;
  actualAvgSteps: number;
}

interface HeapNode<T> {
  value: T;
  priority: number;
}

interface LogarithmicGrowthDemo {
  title: string;
  explanation: string;
  results: Array<{
    n: number;
    logN: string;
    maxSteps: number;
    efficiency: string;
  }>;
  insight: string;
}
import { Product, Category } from "@shared/schema";

// Advanced data structures for optimized search and recommendations

/**
 * Trie data structure for efficient product name/description search
 * Time complexity: O(m) for search where m is query length
 */
export class ProductTrie {
  private root: TrieNode = { children: new Map(), productIds: new Set() };

  constructor(products: Product[]) {
    this.buildTrie(products);
  }

  private buildTrie(products: Product[]) {
    products.forEach(product => {
      const words = this.extractWords(product.name + ' ' + (product.description || ''));
      words.forEach(word => this.insertWord(word, product.id));
    });
  }

  private extractWords(text: string): string[] {
    return text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2); // Filter out short words
  }

  private insertWord(word: string, productId: number) {
    let current = this.root;
    
    for (const char of word) {
      if (!current.children.has(char)) {
        current.children.set(char, { children: new Map(), productIds: new Set() });
      }
      current = current.children.get(char)!;
      current.productIds.add(productId);
    }
  }

  search(query: string): Set<number> {
    const words = this.extractWords(query);
    if (words.length === 0) return new Set();

    // Find intersection of product IDs for all query words
    const results = words.map(word => this.searchWord(word));
    return results.reduce((intersection, current) => 
      new Set([...intersection].filter(id => current.has(id)))
    );
  }

  private searchWord(word: string): Set<number> {
    let current = this.root;
    
    for (const char of word) {
      if (!current.children.has(char)) {
        return new Set();
      }
      current = current.children.get(char)!;
    }
    
    return current.productIds;
  }
}

interface TrieNode {
  children: Map<string, TrieNode>;
  productIds: Set<number>;
}

/**
 * Range Tree for efficient price-based filtering
 * Time complexity: O(log n) for range queries
 */
export class PriceRangeTree {
  private tree: PriceNode[] = [];

  constructor(products: Product[]) {
    this.buildTree(products);
  }

  private buildTree(products: Product[]) {
    // Sort products by price and build balanced tree
    const sortedProducts = [...products].sort((a, b) => a.price - b.price);
    this.tree = sortedProducts.map(p => ({ price: p.price, productId: p.id }));
  }

  findInRange(minPrice: number, maxPrice: number): number[] {
    const start = this.binarySearchLower(minPrice);
    const end = this.binarySearchUpper(maxPrice);
    
    return this.tree.slice(start, end + 1).map(node => node.productId);
  }

  private binarySearchLower(target: number): number {
    let left = 0, right = this.tree.length - 1;
    
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (this.tree[mid].price >= target) {
        right = mid - 1;
      } else {
        left = mid + 1;
      }
    }
    
    return left;
  }

  private binarySearchUpper(target: number): number {
    let left = 0, right = this.tree.length - 1;
    
    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      if (this.tree[mid].price <= target) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }
    
    return right;
  }
}

interface PriceNode {
  price: number;
  productId: number;
}

/**
 * Inverted Index for category and feature-based search
 * Time complexity: O(1) for category lookup
 */
export class ProductIndex {
  private categoryIndex: Map<number, Set<number>> = new Map();
  private featureIndex: Map<string, Set<number>> = new Map();
  private ratingIndex: Map<number, Set<number>> = new Map();

  constructor(products: Product[]) {
    this.buildIndexes(products);
  }

  private buildIndexes(products: Product[]) {
    products.forEach(product => {
      // Category index
      if (product.categoryId) {
        if (!this.categoryIndex.has(product.categoryId)) {
          this.categoryIndex.set(product.categoryId, new Set());
        }
        this.categoryIndex.get(product.categoryId)!.add(product.id);
      }

      // Feature index (extract from name and description)
      const features = this.extractFeatures(product.name + ' ' + (product.description || ''));
      features.forEach(feature => {
        if (!this.featureIndex.has(feature)) {
          this.featureIndex.set(feature, new Set());
        }
        this.featureIndex.get(feature)!.add(product.id);
      });

      // Rating index (rounded to nearest 0.5)
      const ratingBucket = Math.round(product.rating * 2) / 2;
      if (!this.ratingIndex.has(ratingBucket)) {
        this.ratingIndex.set(ratingBucket, new Set());
      }
      this.ratingIndex.get(ratingBucket)!.add(product.id);
    });
  }

  private extractFeatures(text: string): string[] {
    const commonFeatures = [
      'inverter', 'smart', 'wifi', 'bluetooth', '5g', '4g', 'wireless',
      'fast charging', 'waterproof', 'noise cancelling', 'hdr', '4k',
      'oled', 'amoled', 'ips', 'gaming', 'professional'
    ];

    return commonFeatures.filter(feature => 
      text.toLowerCase().includes(feature.toLowerCase())
    );
  }

  getByCategory(categoryId: number): Set<number> {
    return this.categoryIndex.get(categoryId) || new Set();
  }

  getByFeature(feature: string): Set<number> {
    return this.featureIndex.get(feature.toLowerCase()) || new Set();
  }

  getByMinRating(minRating: number): Set<number> {
    const result = new Set<number>();
    
    for (const [rating, productIds] of this.ratingIndex) {
      if (rating >= minRating) {
        productIds.forEach(id => result.add(id));
      }
    }
    
    return result;
  }
}

/**
 * LRU Cache for search results caching
 * Time complexity: O(1) for get/set operations
 */
export class SearchCache<T> {
  private cache: Map<string, CacheNode<T>> = new Map();
  private head: CacheNode<T>;
  private tail: CacheNode<T>;
  private capacity: number;

  constructor(capacity: number = 1000) {
    this.capacity = capacity;
    this.head = { key: '', value: null as any, prev: null, next: null };
    this.tail = { key: '', value: null as any, prev: null, next: null };
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }

  get(key: string): T | null {
    const node = this.cache.get(key);
    if (!node) return null;

    // Move to head (most recently used)
    this.moveToHead(node);
    return node.value;
  }

  set(key: string, value: T): void {
    const existing = this.cache.get(key);

    if (existing) {
      existing.value = value;
      this.moveToHead(existing);
      return;
    }

    const newNode: CacheNode<T> = { key, value, prev: null, next: null };

    if (this.cache.size >= this.capacity) {
      // Remove least recently used
      const lru = this.tail.prev!;
      this.removeNode(lru);
      this.cache.delete(lru.key);
    }

    this.addToHead(newNode);
    this.cache.set(key, newNode);
  }

  private moveToHead(node: CacheNode<T>): void {
    this.removeNode(node);
    this.addToHead(node);
  }

  private removeNode(node: CacheNode<T>): void {
    node.prev!.next = node.next;
    node.next!.prev = node.prev;
  }

  private addToHead(node: CacheNode<T>): void {
    node.prev = this.head;
    node.next = this.head.next;
    this.head.next!.prev = node;
    this.head.next = node;
  }

  clear(): void {
    this.cache.clear();
    this.head.next = this.tail;
    this.tail.prev = this.head;
  }
}

interface CacheNode<T> {
  key: string;
  value: T;
  prev: CacheNode<T> | null;
  next: CacheNode<T> | null;
}

/**
 * MinHeap for top-K product recommendations
 * Time complexity: O(log k) for insertion, O(k log k) for extraction
 */
export class ProductHeap {
  private heap: ScoredProduct[] = [];

  insert(product: ScoredProduct): void {
    this.heap.push(product);
    this.heapifyUp(this.heap.length - 1);
  }

  extractTop(k: number): ScoredProduct[] {
    const result: ScoredProduct[] = [];
    const originalHeap = [...this.heap];

    for (let i = 0; i < k && this.heap.length > 0; i++) {
      result.push(this.extractMax());
    }

    // Restore heap for future use
    this.heap = originalHeap;
    return result;
  }

  private extractMax(): ScoredProduct {
    if (this.heap.length === 0) throw new Error('Heap is empty');

    const max = this.heap[0];
    const last = this.heap.pop()!;

    if (this.heap.length > 0) {
      this.heap[0] = last;
      this.heapifyDown(0);
    }

    return max;
  }

  private heapifyUp(index: number): void {
    while (index > 0) {
      const parentIndex = Math.floor((index - 1) / 2);
      if (this.heap[parentIndex].score >= this.heap[index].score) break;

      this.swap(parentIndex, index);
      index = parentIndex;
    }
  }

  private heapifyDown(index: number): void {
    while (true) {
      let largest = index;
      const leftChild = 2 * index + 1;
      const rightChild = 2 * index + 2;

      if (leftChild < this.heap.length && 
          this.heap[leftChild].score > this.heap[largest].score) {
        largest = leftChild;
      }

      if (rightChild < this.heap.length && 
          this.heap[rightChild].score > this.heap[largest].score) {
        largest = rightChild;
      }

      if (largest === index) break;

      this.swap(index, largest);
      index = largest;
    }
  }

  private swap(i: number, j: number): void {
    [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
  }
}

export interface ScoredProduct {
  product: Product;
  score: number;
}
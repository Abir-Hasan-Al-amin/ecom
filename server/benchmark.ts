import { Product } from "@shared/schema";

export interface ProductBenchmark {
  productId: number;
  overallScore: number;
  performanceScore: number;
  valueScore: number;
  qualityScore: number;
  energyEfficiency?: number;
  specifications: BenchmarkSpecs;
  pros: string[];
  cons: string[];
  category: string;
  comparison: ComparisonMetrics;
}

export interface BenchmarkSpecs {
  [key: string]: string | number;
}

export interface ComparisonMetrics {
  priceRank: number;
  ratingRank: number;
  featureRank: number;
  popularityRank: number;
  totalProducts: number;
}

export class ProductBenchmarkEngine {
  private products: Product[];
  private benchmarks: Map<number, ProductBenchmark> = new Map();

  constructor(products: Product[]) {
    this.products = products;
    this.generateBenchmarks();
  }

  private generateBenchmarks() {
    // Group products by category for comparison
    const categories = this.groupProductsByCategory();

    // Generate benchmarks for each category
    Object.entries(categories).forEach(([category, categoryProducts]) => {
      this.generateCategoryBenchmarks(category, categoryProducts);
    });
  }

  private groupProductsByCategory(): { [key: string]: Product[] } {
    const categories: { [key: string]: Product[] } = {};
    
    this.products.forEach(product => {
      const category = this.detectProductCategory(product);
      if (!categories[category]) {
        categories[category] = [];
      }
      categories[category].push(product);
    });

    return categories;
  }

  private detectProductCategory(product: Product): string {
    const name = product.name.toLowerCase();
    const desc = (product.description || '').toLowerCase();
    const text = `${name} ${desc}`;

    if (text.includes('refrigerator') || text.includes('fridge')) return 'Refrigerator';
    if (text.includes(' ac') || text.includes('air conditioner') || (text.includes('ton') && !text.includes('washing'))) return 'Air Conditioner';
    if (text.includes(' tv') || text.includes('television')) return 'Television';
    if (text.includes('washing machine') || text.includes('washer')) return 'Washing Machine';
    if (text.includes('microwave')) return 'Microwave';
    if (text.includes('smartphone') || text.includes('phone') || text.includes('mobile')) return 'Smartphone';
    if (text.includes('laptop') || text.includes('notebook')) return 'Laptop';
    
    return 'Electronics';
  }

  private generateCategoryBenchmarks(category: string, products: Product[]) {
    products.forEach((product, index) => {
      const benchmark = this.calculateBenchmark(product, products, category);
      this.benchmarks.set(product.id!, benchmark);
    });
  }

  private calculateBenchmark(product: Product, categoryProducts: Product[], category: string): ProductBenchmark {
    const specs = this.extractSpecifications(product, category);
    const comparison = this.calculateComparison(product, categoryProducts);
    
    // Calculate scores
    const performanceScore = this.calculatePerformanceScore(product, specs, category);
    const valueScore = this.calculateValueScore(product, categoryProducts);
    const qualityScore = this.calculateQualityScore(product);
    const overallScore = (performanceScore + valueScore + qualityScore) / 3;

    const prosAndCons = this.generateProsAndCons(product, specs, category);

    return {
      productId: product.id!,
      overallScore: Math.round(overallScore * 10) / 10,
      performanceScore: Math.round(performanceScore * 10) / 10,
      valueScore: Math.round(valueScore * 10) / 10,
      qualityScore: Math.round(qualityScore * 10) / 10,
      energyEfficiency: this.calculateEnergyEfficiency(product, category),
      specifications: specs,
      pros: prosAndCons.pros,
      cons: prosAndCons.cons,
      category,
      comparison
    };
  }

  private extractSpecifications(product: Product, category: string): BenchmarkSpecs {
    const specs: BenchmarkSpecs = {};
    const name = product.name.toLowerCase();
    const desc = (product.description || '').toLowerCase();

    switch (category) {
      case 'Air Conditioner':
        const tonMatch = name.match(/(\d+(?:\.\d+)?)\s*ton/);
        if (tonMatch) specs.capacity = `${tonMatch[1]} Ton`;
        if (desc.includes('inverter')) specs.technology = 'Inverter';
        if (desc.includes('smart')) specs.connectivity = 'Smart/Wi-Fi';
        specs.energyRating = this.extractEnergyRating(desc);
        break;

      case 'Refrigerator':
        const literMatch = name.match(/(\d+)l/i);
        if (literMatch) specs.capacity = `${literMatch[1]}L`;
        if (desc.includes('frost free')) specs.defrosting = 'Frost Free';
        if (desc.includes('inverter')) specs.compressor = 'Inverter';
        break;

      case 'Television':
        const sizeMatch = name.match(/(\d+)[''"]/);
        if (sizeMatch) specs.screenSize = `${sizeMatch[1]}"`;
        if (desc.includes('4k') || name.includes('4k')) specs.resolution = '4K UHD';
        else if (desc.includes('full hd') || name.includes('full hd')) specs.resolution = 'Full HD';
        if (desc.includes('smart')) specs.smartTV = 'Yes';
        break;

      case 'Washing Machine':
        const kgMatch = name.match(/(\d+(?:\.\d+)?)\s*kg/i);
        if (kgMatch) specs.capacity = `${kgMatch[1]} KG`;
        if (desc.includes('front load')) specs.type = 'Front Load';
        else if (desc.includes('top load')) specs.type = 'Top Load';
        break;

      case 'Smartphone':
        const gbMatch = name.match(/(\d+)gb/i);
        if (gbMatch) specs.storage = `${gbMatch[1]}GB`;
        if (desc.includes('5g')) specs.connectivity = '5G';
        const mpMatch = desc.match(/(\d+)mp/i);
        if (mpMatch) specs.camera = `${mpMatch[1]}MP`;
        break;
    }

    return specs;
  }

  private extractEnergyRating(text: string): string {
    if (text.includes('5 star')) return '5 Star';
    if (text.includes('4 star')) return '4 Star';
    if (text.includes('3 star')) return '3 Star';
    return 'Standard';
  }

  private calculateComparison(product: Product, categoryProducts: Product[]): ComparisonMetrics {
    const sortedByPrice = [...categoryProducts].sort((a, b) => a.price - b.price);
    const sortedByRating = [...categoryProducts].sort((a, b) => b.rating - a.rating);
    const sortedByReviews = [...categoryProducts].sort((a, b) => b.reviewCount - a.reviewCount);

    return {
      priceRank: sortedByPrice.findIndex(p => p.id === product.id) + 1,
      ratingRank: sortedByRating.findIndex(p => p.id === product.id) + 1,
      featureRank: this.calculateFeatureRank(product, categoryProducts),
      popularityRank: sortedByReviews.findIndex(p => p.id === product.id) + 1,
      totalProducts: categoryProducts.length
    };
  }

  private calculateFeatureRank(product: Product, categoryProducts: Product[]): number {
    const features = this.countFeatures(product);
    const sortedByFeatures = [...categoryProducts]
      .map(p => ({ product: p, features: this.countFeatures(p) }))
      .sort((a, b) => b.features - a.features);
    
    return sortedByFeatures.findIndex(item => item.product.id === product.id) + 1;
  }

  private countFeatures(product: Product): number {
    const text = `${product.name} ${product.description || ''}`.toLowerCase();
    const features = ['smart', 'inverter', 'wifi', 'bluetooth', '4k', 'hd', 'frost free', 'energy efficient'];
    return features.filter(feature => text.includes(feature)).length;
  }

  private calculatePerformanceScore(product: Product, specs: BenchmarkSpecs, category: string): number {
    let score = 70; // Base score

    // Premium brand bonus
    if (this.isPremiumBrand(product.name)) score += 10;

    // Feature bonuses
    if (specs.technology === 'Inverter') score += 8;
    if (specs.connectivity === 'Smart/Wi-Fi') score += 6;
    if (specs.energyRating === '5 Star') score += 8;
    if (specs.resolution === '4K UHD') score += 10;

    // Capacity bonuses for appropriate categories
    if (category === 'Air Conditioner' && specs.capacity?.includes('1.5')) score += 5;
    if (category === 'Refrigerator' && parseInt(specs.capacity?.replace('L', '') || '0') > 300) score += 5;

    return Math.min(100, score);
  }

  private calculateValueScore(product: Product, categoryProducts: Product[]): number {
    const avgPrice = categoryProducts.reduce((sum, p) => sum + p.price, 0) / categoryProducts.length;
    const priceRatio = product.price / avgPrice;
    const ratingBonus = (product.rating - 4) * 10; // Bonus for high ratings

    let score = 70;
    
    // Price value scoring
    if (priceRatio < 0.8) score += 15; // Great value
    else if (priceRatio < 1.0) score += 10; // Good value
    else if (priceRatio > 1.5) score -= 15; // Expensive

    // Rating bonus
    score += Math.max(0, ratingBonus);

    // Sale bonus
    if (product.isSale) score += 5;

    return Math.max(10, Math.min(100, score));
  }

  private calculateQualityScore(product: Product): number {
    let score = product.rating * 15; // Base on rating (0-75)

    // Brand quality bonus
    if (this.isPremiumBrand(product.name)) score += 15;

    // Review count bonus
    if (product.reviewCount > 200) score += 10;
    else if (product.reviewCount > 100) score += 5;

    return Math.min(100, score);
  }

  private calculateEnergyEfficiency(product: Product, category: string): number | undefined {
    if (!['Air Conditioner', 'Refrigerator', 'Washing Machine'].includes(category)) return undefined;

    const text = `${product.name} ${product.description || ''}`.toLowerCase();
    
    if (text.includes('5 star')) return 95;
    if (text.includes('4 star')) return 80;
    if (text.includes('3 star')) return 65;
    if (text.includes('inverter')) return 85;
    
    return 70; // Default efficiency
  }

  private generateProsAndCons(product: Product, specs: BenchmarkSpecs, category: string): {pros: string[], cons: string[]} {
    const pros: string[] = [];
    const cons: string[] = [];
    const text = `${product.name} ${product.description || ''}`.toLowerCase();

    // Universal pros
    if (product.rating >= 4.5) pros.push('Excellent customer ratings');
    if (product.isSale) pros.push('Currently on sale');
    if (this.isPremiumBrand(product.name)) pros.push('Trusted premium brand');
    if (product.reviewCount > 200) pros.push('Well-reviewed product');
    if (product.rating >= 4.0 && product.rating < 4.5) pros.push('Good customer satisfaction');

    // Category-specific pros/cons
    switch (category) {
      case 'Air Conditioner':
        if (specs.technology === 'Inverter') pros.push('Energy-efficient inverter technology');
        if (specs.connectivity) pros.push('Smart connectivity features');
        if (specs.energyRating === '5 Star') pros.push('Highest energy efficiency rating');
        if (!text.includes('inverter')) cons.push('Non-inverter technology may consume more power');
        break;

      case 'Refrigerator':
        if (specs.defrosting === 'Frost Free') pros.push('No manual defrosting required');
        if (specs.compressor === 'Inverter') pros.push('Inverter compressor for energy savings');
        if (parseInt(specs.capacity?.replace('L', '') || '0') > 300) pros.push('Large storage capacity');
        break;

      case 'Television':
        if (specs.resolution === '4K UHD') pros.push('Ultra HD 4K resolution');
        if (specs.smartTV === 'Yes') pros.push('Smart TV with streaming apps');
        if (!text.includes('smart')) cons.push('Basic TV without smart features');
        break;
    }

    // Price-based pros/cons
    if (product.price < 30000) pros.push('Budget-friendly pricing');
    if (product.price > 100000) cons.push('Premium pricing may not suit all budgets');

    return { pros: pros.slice(0, 4), cons: cons.slice(0, 3) };
  }

  private isPremiumBrand(name: string): boolean {
    const premiumBrands = ['samsung', 'lg', 'daikin', 'sony', 'hitachi', 'apple'];
    return premiumBrands.some(brand => name.toLowerCase().includes(brand));
  }

  getBenchmark(productId: number): ProductBenchmark | undefined {
    return this.benchmarks.get(productId);
  }

  getAllBenchmarks(): ProductBenchmark[] {
    return Array.from(this.benchmarks.values());
  }

  getCategoryBenchmarks(category: string): ProductBenchmark[] {
    return Array.from(this.benchmarks.values())
      .filter(benchmark => benchmark.category === category)
      .sort((a, b) => b.overallScore - a.overallScore);
  }

  getTopPerformers(limit: number = 10): ProductBenchmark[] {
    return Array.from(this.benchmarks.values())
      .sort((a, b) => b.overallScore - a.overallScore)
      .slice(0, limit);
  }

  getBestValue(limit: number = 10): ProductBenchmark[] {
    return Array.from(this.benchmarks.values())
      .sort((a, b) => b.valueScore - a.valueScore)
      .slice(0, limit);
  }
}
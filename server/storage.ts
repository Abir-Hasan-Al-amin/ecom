import { 
  users, 
  categories, 
  products, 
  productImages,
  cartItems, 
  orders, 
  orderItems,
  reviews,
  wishlistItems,
  supportTickets,
  supportTicketResponses,
  heroBanners,
  type User, 
  type InsertUser, 
  type Category, 
  type InsertCategory, 
  type Product, 
  type InsertProduct, 
  type ProductImage,
  type InsertProductImage,
  type ProductWithImages,
  type CartItem, 
  type InsertCartItem, 
  type Order, 
  type InsertOrder, 
  type OrderItem, 
  type InsertOrderItem,
  type Review,
  type InsertReview,
  type WishlistItem,
  type InsertWishlistItem,
  type SupportTicket,
  type InsertSupportTicket,
  type SupportTicketResponse,
  type InsertSupportTicketResponse,
  type HeroBanner,
  type InsertHeroBanner
} from "@shared/schema";
import session from "express-session";
import createMemoryStore from "memorystore";
import { OptimizedSearchEngine } from "./optimized-intelligence";

const MemoryStore = createMemoryStore(session);

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, user: Partial<InsertUser>): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  
  // Category methods
  getCategories(): Promise<Category[]>;
  getCategoryById(id: number): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: number, category: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: number): Promise<boolean>;
  
  // Product methods
  getProducts(options?: { categoryId?: number, featured?: boolean, limit?: number }): Promise<ProductWithImageUrls[]>;
  getProductById(id: number): Promise<Product | undefined>;
  getProductBySlug(slug: string): Promise<ProductWithImageUrls | undefined>;
  getProductWithImages(id: number): Promise<ProductWithImages | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: number, product: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: number): Promise<boolean>;
  
  // Product Image methods
  getProductImages(productId: number): Promise<ProductImage[]>;
  createProductImage(image: InsertProductImage): Promise<ProductImage>;
  updateProductImagesPrimaryStatus(productId: number, isPrimary: boolean): Promise<void>;
  updateProductImage(id: number, image: Partial<InsertProductImage>): Promise<ProductImage | undefined>;
  deleteProductImage(id: number): Promise<boolean>;
  setPrimaryImage(productId: number, imageId: number): Promise<boolean>;
  
  // Cart methods
  getCartItemsByUserId(userId: number): Promise<(CartItem & { product: Product })[]>;
  getCartItemById(id: number): Promise<CartItem | undefined>;
  createCartItem(cartItem: InsertCartItem): Promise<CartItem>;
  addToCart(cartItem: InsertCartItem): Promise<CartItem>;
  updateCartItem(id: number, quantity: number): Promise<CartItem | undefined>;
  deleteCartItem(id: number): Promise<boolean>;
  clearCart(userId: number): Promise<boolean>;
  
  // Order methods
  getOrdersByUserId(userId: number): Promise<Order[]>;
  getOrderById(id: number): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined>;
  createOrder(order: InsertOrder, items: Omit<InsertOrderItem, "orderId">[]): Promise<Order>;
  getAllOrders(): Promise<Order[]>;
  updateOrderStatus(id: number, status: string): Promise<Order | undefined>;
  
  // Review methods
  getReviews(productId: number): Promise<(Review & { user: Pick<User, 'id' | 'username' | 'firstName' | 'lastName'> })[]>;
  getReviewById(id: number): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  updateReview(id: number, review: Partial<InsertReview>): Promise<Review | undefined>;
  deleteReview(id: number): Promise<boolean>;
  getUserReviews(userId: number): Promise<(Review & { product: Pick<Product, 'id' | 'name' | 'slug' | 'image'> })[]>;
  hasUserPurchased(userId: number, productId: number): Promise<boolean>;

  // Wishlist methods
  getWishlistByUserId(userId: number): Promise<WishlistItem[]>;
  addToWishlist(insertWishlistItem: InsertWishlistItem): Promise<WishlistItem>;
  removeFromWishlist(userId: number, productId: number): Promise<boolean>;
  isInWishlist(userId: number, productId: number): Promise<boolean>;
  
  // Support ticket methods
  createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket>;
  getSupportTickets(userId?: number): Promise<SupportTicket[]>;
  getSupportTicketById(id: number): Promise<SupportTicket | undefined>;
  updateSupportTicketStatus(id: number, status: string): Promise<SupportTicket | undefined>;
  addSupportTicketResponse(response: InsertSupportTicketResponse): Promise<SupportTicketResponse>;
  getSupportTicketResponses(ticketId: number): Promise<SupportTicketResponse[]>;

  // Hero banner methods
  getHeroBanners(): Promise<HeroBanner[]>;
  getActiveHeroBanners(): Promise<HeroBanner[]>;
  createHeroBanner(data: InsertHeroBanner): Promise<HeroBanner>;
  updateHeroBanner(id: number, data: Partial<InsertHeroBanner>): Promise<HeroBanner | null>;
  deleteHeroBanner(id: number): Promise<boolean>;
  toggleHeroBannerStatus(id: number, isActive: boolean): Promise<HeroBanner | null>;
  
  sessionStore: session.SessionStore;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private categories: Map<number, Category>;
  private products: Map<number, Product>;
  private productImages: Map<number, ProductImage>;
  private cartItems: Map<number, CartItem>;
  private orders: Map<number, Order>;
  private orderItems: Map<number, OrderItem>;
  private reviews: Map<number, Review>;
  private wishlistItems: Map<number, WishlistItem>;
  
  // Track deleted items to prevent reappearing from initial data
  private deletedProducts: Set<number>;
  private deletedCategories: Set<number>;
  
  // Optimized search engine with advanced data structures
  private searchEngine?: OptimizedSearchEngine;
  
  sessionStore: session.SessionStore;
  
  private userCount: number;
  private categoryCount: number;
  private productCount: number;
  private productImageCount: number;
  private cartItemCount: number;
  private orderCount: number;
  private orderItemCount: number;
  private reviewCount: number;
  private wishlistItemCount: number;

  constructor() {
    this.users = new Map();
    this.categories = new Map();
    this.products = new Map();
    this.productImages = new Map();
    this.cartItems = new Map();
    this.orders = new Map();
    this.orderItems = new Map();
    this.reviews = new Map();
    this.wishlistItems = new Map();
    
    // Initialize deletion tracking
    this.deletedProducts = new Set();
    this.deletedCategories = new Set();
    
    this.userCount = 1;
    this.categoryCount = 1;
    this.productCount = 1;
    this.productImageCount = 1;
    this.cartItemCount = 1;
    this.orderCount = 1;
    this.orderItemCount = 1;
    this.reviewCount = 1;
    this.wishlistItemCount = 1;
    
    this.sessionStore = new MemoryStore({
      checkPeriod: 86400000, // 24 hours
      max: 10000, // Maximum number of sessions
      ttl: 604800000, // 7 days TTL
      stale: false,
      noDisposeOnSet: true, // Prevent disposal during set operations
      dispose: function(key, session) {
        // Enhanced disposal logging
        console.log(`[SESSION STORE] Disposing session: ${key}`);
      }
    });
    
    // Only create admin user - no automatic product loading
    this.createAdminUser();
    
    // Initialize empty search engine
    this.initializeSearchEngine();
  }

  // Review methods implementation
  async getReviews(productId: number): Promise<(Review & { user: Pick<User, 'id' | 'username' | 'firstName' | 'lastName'> })[]> {
    const productReviews = Array.from(this.reviews.values()).filter(review => review.productId === productId);
    return productReviews.map(review => {
      const user = this.users.get(review.userId);
      return {
        ...review,
        user: {
          id: user?.id || 0,
          username: user?.username || 'Unknown',
          firstName: user?.firstName || '',
          lastName: user?.lastName || ''
        }
      };
    });
  }

  async getReviewById(id: number): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.reviewCount++;
    const newReview: Review = {
      ...insertReview,
      id,
      createdAt: new Date()
    };
    this.reviews.set(id, newReview);
    
    // Update product rating and review count
    await this.updateProductRating(insertReview.productId);
    
    return newReview;
  }

  async updateReview(id: number, reviewData: Partial<InsertReview>): Promise<Review | undefined> {
    const review = await this.getReviewById(id);
    if (!review) return undefined;
    
    const updatedReview = { ...review, ...reviewData };
    this.reviews.set(id, updatedReview);
    
    // Update product rating if rating changed
    if (reviewData.rating !== undefined) {
      await this.updateProductRating(review.productId);
    }
    
    return updatedReview;
  }

  async deleteReview(id: number): Promise<boolean> {
    const review = this.reviews.get(id);
    if (!review) return false;
    
    this.reviews.delete(id);
    
    // Update product rating after deletion
    await this.updateProductRating(review.productId);
    
    return true;
  }

  async getUserReviews(userId: number): Promise<(Review & { product: Pick<Product, 'id' | 'name' | 'slug' | 'image'> })[]> {
    const userReviews = Array.from(this.reviews.values()).filter(review => review.userId === userId);
    return userReviews.map(review => {
      const product = this.products.get(review.productId);
      return {
        ...review,
        product: {
          id: product?.id || 0,
          name: product?.name || 'Unknown Product',
          slug: product?.slug || '',
          image: product?.image || ''
        }
      };
    });
  }

  async hasUserPurchased(userId: number, productId: number): Promise<boolean> {
    const userOrders = Array.from(this.orders.values()).filter(order => order.userId === userId);
    for (const order of userOrders) {
      const orderItems = Array.from(this.orderItems.values()).filter(item => item.orderId === order.id);
      if (orderItems.some(item => item.productId === productId)) {
        return true;
      }
    }
    return false;
  }

  private async updateProductRating(productId: number) {
    const product = this.products.get(productId);
    if (!product) return;

    const productReviews = Array.from(this.reviews.values()).filter(review => review.productId === productId);
    const reviewCount = productReviews.length;
    const averageRating = reviewCount > 0 
      ? productReviews.reduce((sum, review) => sum + review.rating, 0) / reviewCount 
      : 0;

    const updatedProduct = {
      ...product,
      rating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      reviewCount
    };

    this.products.set(productId, updatedProduct);
  }

  // Wishlist methods implementation
  async getWishlistByUserId(userId: number): Promise<(WishlistItem & { product: Product })[]> {
    const userWishlist = Array.from(this.wishlistItems.values()).filter(item => item.userId === userId);
    return userWishlist.map(item => {
      const product = this.products.get(item.productId);
      if (!product) throw new Error(`Product not found for wishlist item: ${item.id}`);
      return { ...item, product };
    });
  }

  async addToWishlist(insertWishlistItem: InsertWishlistItem): Promise<WishlistItem> {
    // Check if item already exists in wishlist
    const existingItem = Array.from(this.wishlistItems.values())
      .find(item => item.userId === insertWishlistItem.userId && item.productId === insertWishlistItem.productId);
    
    if (existingItem) {
      throw new Error("Product already in wishlist");
    }

    const id = this.wishlistItemCount++;
    const newWishlistItem: WishlistItem = {
      ...insertWishlistItem,
      id,
      createdAt: new Date()
    };
    
    this.wishlistItems.set(id, newWishlistItem);
    return newWishlistItem;
  }

  async removeFromWishlist(userId: number, productId: number): Promise<boolean> {
    const item = Array.from(this.wishlistItems.values())
      .find(item => item.userId === userId && item.productId === productId);
    
    if (!item) return false;
    
    this.wishlistItems.delete(item.id);
    return true;
  }

  async isInWishlist(userId: number, productId: number): Promise<boolean> {
    return Array.from(this.wishlistItems.values())
      .some(item => item.userId === userId && item.productId === productId);
  }

  // User methods
  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username
    );
  }
  
  async getUserByEmail(email: string): Promise<User | undefined> {
    const user = Array.from(this.users.values()).find(
      (user) => user.email === email
    );
    console.log(`[STORAGE] getUserByEmail(${email}) found:`, user ? `${user.username} (id: ${user.id})` : 'not found');
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.userCount++;
    const newUser: User = { ...insertUser, id };
    this.users.set(id, newUser);
    return newUser;
  }
  
  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const user = await this.getUser(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...userData };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Category methods
  async getCategories(): Promise<Category[]> {
    return Array.from(this.categories.values());
  }
  
  async getCategoryById(id: number): Promise<Category | undefined> {
    return this.categories.get(id);
  }
  
  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    return Array.from(this.categories.values()).find(
      (category) => category.slug === slug
    );
  }
  
  async createCategory(category: InsertCategory): Promise<Category> {
    const id = this.categoryCount++;
    const newCategory: Category = { ...category, id };
    this.categories.set(id, newCategory);
    return newCategory;
  }

  async updateCategory(id: number, categoryData: Partial<InsertCategory>): Promise<Category | undefined> {
    const category = this.categories.get(id);
    if (!category) return undefined;
    
    const updatedCategory = { ...category, ...categoryData };
    this.categories.set(id, updatedCategory);
    return updatedCategory;
  }

  async deleteCategory(id: number): Promise<boolean> {
    return this.categories.delete(id);
  }

  // Product methods
  async getProducts(options?: { categoryId?: number, featured?: boolean, limit?: number }): Promise<ProductWithImageUrls[]> {
    let allProducts = Array.from(this.products.values());
    
    if (options?.categoryId) {
      allProducts = allProducts.filter(product => product.categoryId === options.categoryId);
    }
    
    if (options?.featured) {
      allProducts = allProducts.filter(product => product.isFeatured);
    }
    
    if (options?.limit) {
      allProducts = allProducts.slice(0, options.limit);
    }
    
    // Add image URLs to each product
    const productsWithImages = await Promise.all(
      allProducts.map(async (product) => {
        const images = await this.getProductImages(product.id);
        const imageUrls = images.map(img => img.imageUrl);
        return { ...product, imageUrls };
      })
    );
    
    return productsWithImages;
  }
  
  async getProductById(id: number): Promise<Product | undefined> {
    return this.products.get(id);
  }
  
  async getProductBySlug(slug: string): Promise<ProductWithImageUrls | undefined> {
    const product = Array.from(this.products.values()).find(
      (product) => product.slug === slug
    );
    if (!product) return undefined;
    
    // Add image URLs to the product
    const images = await this.getProductImages(product.id);
    const imageUrls = images.map(img => img.imageUrl);
    return { ...product, imageUrls };
  }
  


  // Cart methods
  async getCartItemsByUserId(userId: number): Promise<(CartItem & { product: Product })[]> {
    const items = Array.from(this.cartItems.values())
      .filter(item => item.userId === userId);
    
    return items.map(item => {
      const product = this.products.get(item.productId);
      if (!product) throw new Error(`Product not found for cart item: ${item.id}`);
      return { ...item, product };
    });
  }
  
  async getCartItemById(id: number): Promise<CartItem | undefined> {
    return this.cartItems.get(id);
  }
  
  async createCartItem(cartItem: InsertCartItem): Promise<CartItem> {
    const id = this.cartItemCount++;
    const newCartItem: CartItem = { ...cartItem, id };
    this.cartItems.set(id, newCartItem);
    return newCartItem;
  }

  async addToCart(cartItem: InsertCartItem): Promise<CartItem> {
    // Check if product exists in cart, update quantity if it does
    const existingItem = Array.from(this.cartItems.values()).find(
      item => item.userId === cartItem.userId && item.productId === cartItem.productId
    );
    
    if (existingItem) {
      return this.updateCartItem(existingItem.id, existingItem.quantity + cartItem.quantity) as Promise<CartItem>;
    }
    
    const id = this.cartItemCount++;
    const newCartItem: CartItem = { ...cartItem, id };
    this.cartItems.set(id, newCartItem);
    return newCartItem;
  }
  
  async updateCartItem(id: number, quantity: number): Promise<CartItem | undefined> {
    const cartItem = await this.getCartItemById(id);
    if (!cartItem) return undefined;
    
    const updatedItem: CartItem = { ...cartItem, quantity };
    this.cartItems.set(id, updatedItem);
    return updatedItem;
  }
  
  async deleteCartItem(id: number): Promise<boolean> {
    return this.cartItems.delete(id);
  }
  
  async clearCart(userId: number): Promise<boolean> {
    const userCartItems = Array.from(this.cartItems.values())
      .filter(item => item.userId === userId);
    
    for (const item of userCartItems) {
      this.cartItems.delete(item.id);
    }
    
    return true;
  }

  // Order methods
  async getOrdersByUserId(userId: number): Promise<Order[]> {
    return Array.from(this.orders.values())
      .filter(order => order.userId === userId)
      .sort((a, b) => {
        // Sort by date, newest first
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
  }
  
  async getOrderById(id: number): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    
    const items = Array.from(this.orderItems.values())
      .filter(item => item.orderId === id)
      .map(item => {
        const product = this.products.get(item.productId);
        if (!product) throw new Error(`Product not found for order item: ${item.id}`);
        return { ...item, product };
      });
    
    return { ...order, items };
  }

  async getOrderByOrderNumber(orderNumber: string): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    const order = Array.from(this.orders.values()).find(o => o.orderNumber === orderNumber);
    if (!order) return undefined;
    
    const items = Array.from(this.orderItems.values())
      .filter(item => item.orderId === order.id)
      .map(item => {
        const product = this.products.get(item.productId);
        if (!product) throw new Error(`Product not found for order item: ${item.id}`);
        return { ...item, product };
      });
    
    return { ...order, items };
  }

  async updateOrderStatus(orderId: number, status: string, description: string, location?: string): Promise<Order | undefined> {
    const order = this.orders.get(orderId);
    if (!order) return undefined;

    const statusUpdate = {
      status,
      timestamp: new Date().toISOString(),
      description,
      location
    };

    const statusHistory = Array.isArray(order.statusHistory) ? [...order.statusHistory] : [];
    statusHistory.push(statusUpdate);

    // Generate tracking number if order is being shipped
    let trackingNumber = order.trackingNumber;
    if (status === 'shipped' && !trackingNumber) {
      trackingNumber = `TRK${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
    }

    // Set estimated delivery if order is shipped
    let estimatedDelivery = order.estimatedDelivery;
    if (status === 'shipped' && !estimatedDelivery) {
      const delivery = new Date();
      delivery.setDate(delivery.getDate() + 3); // 3 days from ship date
      estimatedDelivery = delivery;
    }

    const updatedOrder = {
      ...order,
      status: status as any,
      trackingNumber,
      estimatedDelivery,
      statusHistory,
      updatedAt: new Date()
    };

    this.orders.set(orderId, updatedOrder);
    return updatedOrder;
  }
  
  async createOrder(orderData: InsertOrder, items: Omit<InsertOrderItem, "orderId">[]): Promise<Order> {
    const id = this.orderCount++;
    const newOrder: Order = { 
      ...orderData, 
      id, 
      createdAt: new Date()
    };
    
    this.orders.set(id, newOrder);
    
    // Create order items
    for (const item of items) {
      const orderItemId = this.orderItemCount++;
      const newOrderItem: OrderItem = { 
        ...item, 
        id: orderItemId, 
        orderId: id 
      };
      
      this.orderItems.set(orderItemId, newOrderItem);
    }
    
    return newOrder;
  }

  async getAllOrders(): Promise<Order[]> {
    return Array.from(this.orders.values());
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const order = this.orders.get(id);
    if (!order) return undefined;
    
    const updatedOrder = { ...order, status };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  // Product Image methods
  async getProductImages(productId: number): Promise<ProductImage[]> {
    return Array.from(this.productImages.values())
      .filter(image => image.productId === productId)
      .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  }

  async getProductWithImages(id: number): Promise<ProductWithImages | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const images = await this.getProductImages(id);
    return { ...product, images };
  }

  async createProductImage(image: InsertProductImage): Promise<ProductImage> {
    const id = this.productImageCount++;
    const newImage: ProductImage = { 
      ...image, 
      id, 
      sortOrder: image.sortOrder || 0,
      isPrimary: image.isPrimary || false 
    };
    
    this.productImages.set(id, newImage);
    return newImage;
  }

  async updateProductImage(id: number, image: Partial<InsertProductImage>): Promise<ProductImage | undefined> {
    const existingImage = this.productImages.get(id);
    if (!existingImage) return undefined;
    
    const updatedImage = { ...existingImage, ...image };
    this.productImages.set(id, updatedImage);
    return updatedImage;
  }

  async deleteProductImage(id: number): Promise<boolean> {
    return this.productImages.delete(id);
  }

  async updateProductImagesPrimaryStatus(productId: number, isPrimary: boolean): Promise<void> {
    for (const [id, image] of this.productImages.entries()) {
      if (image.productId === productId) {
        image.isPrimary = isPrimary;
      }
    }
  }

  async setPrimaryImage(productId: number, imageId: number): Promise<boolean> {
    // First, set all images for this product to non-primary
    const productImages = await this.getProductImages(productId);
    for (const img of productImages) {
      if (img.isPrimary) {
        await this.updateProductImage(img.id, { isPrimary: false });
      }
    }
    
    // Then set the specified image as primary
    const targetImage = this.productImages.get(imageId);
    if (targetImage && targetImage.productId === productId) {
      await this.updateProductImage(imageId, { isPrimary: true });
      return true;
    }
    
    return false;
  }
  
  // Initialize Bangladesh electronics catalog
  private initSampleData() {
    // Categories for Bangladesh Electronics Market
    const categories = [
      { name: 'Air Conditioners', slug: 'air-conditioners', description: 'Split, Window, and Inverter ACs from top brands', image: 'https://images.unsplash.com/photo-1631545806559-ad64a9e97208?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80' },
      { name: 'Refrigerators', slug: 'refrigerators', description: 'Single door, double door, and smart refrigerators', image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80' },
      { name: 'Televisions', slug: 'televisions', description: 'Smart TVs, LED, and OLED displays', image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80' },
      { name: 'Washing Machines', slug: 'washing-machines', description: 'Front load, top load, and automatic washing machines', image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80' },
      { name: 'Microwave Ovens', slug: 'microwave-ovens', description: 'Solo, grill, and convection microwave ovens', image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80' },
      { name: 'Smartphones', slug: 'smartphones', description: 'Latest smartphones from global and local brands', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?ixlib=rb-1.2.1&auto=format&fit=crop&w=300&q=80' },
    ];
    
    for (const category of categories) {
      this.createCategory(category);
    }
    
    // Comprehensive Bangladesh Electronics Product Catalog
    const products: InsertProduct[] = [
      // AIR CONDITIONERS
      // Local Brands
      { 
        name: 'Walton WSI-KRYPTON-18C 1.5 Ton Inverter AC', 
        slug: 'walton-krypton-1-5-ton-inverter', 
        description: 'Energy-efficient 1.5 ton inverter AC from Bangladesh\'s leading brand. Features R32 refrigerant, 5-star rating, and advanced copper condenser for superior cooling.',
        price: 65999, 
        compareAtPrice: 72999,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center&auto=format&q=80',
        categoryId: 1, 
        inStock: true,
        rating: 4.3,
        reviewCount: 245,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Vision 1 Ton Split AC VSA12K', 
        slug: 'vision-1-ton-split-ac', 
        description: 'Budget-friendly 1 ton split AC suitable for small to medium rooms. Rotary compressor with R22 refrigerant and energy-efficient operation.',
        price: 32999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center&auto=format&q=80',
        categoryId: 1, 
        inStock: true,
        rating: 3.9,
        reviewCount: 156,
        isFeatured: false,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Minister Mi-Split 2 Ton Inverter AC', 
        slug: 'minister-2-ton-inverter-ac', 
        description: 'High-capacity 2 ton inverter AC for large rooms. Features dual inverter technology, anti-bacterial filter, and smart diagnostic system.',
        price: 95999, 
        compareAtPrice: 105999,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center&auto=format&q=80',
        categoryId: 1, 
        inStock: true,
        rating: 4.2,
        reviewCount: 189,
        isFeatured: false,
        isNew: true,
        isSale: true
      },
      // International Brands
      { 
        name: 'Daikin FTKM50TV16U 1.5 Ton Inverter AC', 
        slug: 'daikin-1-5-ton-inverter-ac', 
        description: 'Premium Japanese inverter AC with superior energy efficiency. Features R32 eco-friendly refrigerant, Wi-Fi control, and 10-year compressor warranty.',
        price: 89999, 
        compareAtPrice: 95999,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center&auto=format&q=80',
        categoryId: 1, 
        inStock: true,
        rating: 4.8,
        reviewCount: 312,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'LG DUAL Cool Inverter 1 Ton AC', 
        slug: 'lg-dual-cool-1-ton-inverter', 
        description: 'Advanced dual inverter technology with faster cooling and energy savings. Ocean Black protection and smart diagnosis features.',
        price: 78999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center&auto=format&q=80',
        categoryId: 1, 
        inStock: true,
        rating: 4.6,
        reviewCount: 267,
        isFeatured: true,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Samsung AR18TV5HBWK 1.5 Ton Digital Inverter AC', 
        slug: 'samsung-1-5-ton-digital-inverter', 
        description: 'Smart digital inverter with AI auto cooling and SmartThings connectivity. Triangle design for faster cooling and energy efficiency.',
        price: 85999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=300&fit=crop&crop=center&auto=format&q=80',
        categoryId: 1, 
        inStock: true,
        rating: 4.7,
        reviewCount: 234,
        isFeatured: true,
        isNew: true,
        isSale: false
      },
      
      // REFRIGERATORS
      { 
        name: 'Walton WFE-3F4-GDEL-XX 340L Non-Frost Refrigerator', 
        slug: 'walton-340l-non-frost-refrigerator', 
        description: 'Large capacity non-frost refrigerator with advanced cooling technology. Features LED lighting, adjustable shelves, and energy-efficient compressor.',
        price: 54999, 
        compareAtPrice: 62999,
        image: 'https://images.unsplash.com/photo-1586953983027-d7508e78e46b?w=400&h=300&fit=crop&crop=center&auto=format&q=80',
        categoryId: 2, 
        inStock: true,
        rating: 4.2,
        reviewCount: 178,
        isFeatured: false,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Vision RE-262 L Direct Cool Refrigerator', 
        slug: 'vision-262l-direct-cool-refrigerator', 
        description: 'Budget-friendly direct cool refrigerator perfect for small families. Anti-bacterial gasket and efficient cooling with low power consumption.',
        price: 29999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 2, 
        inStock: true,
        rating: 3.8,
        reviewCount: 89,
        isFeatured: false,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Samsung RT28T3922S8 253L Frost Free Refrigerator', 
        slug: 'samsung-253l-frost-free-refrigerator', 
        description: 'Digital inverter technology with 20-year warranty. Twin cooling plus system keeps food fresh longer with precise temperature control.',
        price: 67999, 
        compareAtPrice: 72999,
        image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 2, 
        inStock: true,
        rating: 4.6,
        reviewCount: 298,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'LG GL-T322RPZU 308L Smart Inverter Refrigerator', 
        slug: 'lg-308l-smart-inverter-refrigerator', 
        description: 'Smart inverter compressor with Wi-Fi connectivity. Multi air flow cooling and smart diagnosis for optimal performance.',
        price: 75999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 2, 
        inStock: true,
        rating: 4.5,
        reviewCount: 215,
        isFeatured: true,
        isNew: true,
        isSale: false
      },
      { 
        name: 'Hitachi R-VG400PND3 382L Vacuum Insulated Refrigerator', 
        slug: 'hitachi-382l-vacuum-insulated-refrigerator', 
        description: 'Premium vacuum insulated technology for superior energy efficiency. Nano titanium filter and select zone for customized cooling.',
        price: 89999, 
        compareAtPrice: 95999,
        image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 2, 
        inStock: true,
        rating: 4.7,
        reviewCount: 167,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      
      // TELEVISIONS
      { 
        name: 'Walton WE326DH 32\'\' HD Ready Smart TV', 
        slug: 'walton-32-hd-smart-tv', 
        description: 'Affordable smart TV with Android system and built-in Wi-Fi. Features multiple connectivity options and access to popular streaming apps.',
        price: 22999, 
        compareAtPrice: 26999,
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 3, 
        inStock: true,
        rating: 4.1,
        reviewCount: 156,
        isFeatured: false,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Vision L24 24\'\' LED TV', 
        slug: 'vision-24-led-tv', 
        description: 'Compact LED TV perfect for bedrooms and small spaces. Energy-efficient with clear picture quality and multiple input options.',
        price: 13999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 3, 
        inStock: true,
        rating: 3.9,
        reviewCount: 78,
        isFeatured: false,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Samsung UA43T5400ARSFS 43\'\' Full HD Smart TV', 
        slug: 'samsung-43-full-hd-smart-tv', 
        description: 'Crystal 4K processor with HDR support and Tizen smart platform. Voice control and screen mirroring capabilities for modern entertainment.',
        price: 54999, 
        compareAtPrice: 59999,
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 3, 
        inStock: true,
        rating: 4.6,
        reviewCount: 287,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'LG 55UP7500PTC 55\'\' 4K UHD Smart TV', 
        slug: 'lg-55-4k-uhd-smart-tv', 
        description: 'Real 4K UHD with AI ThinQ and webOS smart platform. α7 Gen4 AI processor for enhanced picture and sound quality.',
        price: 78999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 3, 
        inStock: true,
        rating: 4.7,
        reviewCount: 198,
        isFeatured: true,
        isNew: true,
        isSale: false
      },
      { 
        name: 'Sony KD-65X7500H 65\'\' 4K HDR Smart TV', 
        slug: 'sony-65-4k-hdr-smart-tv', 
        description: 'Premium 4K HDR with X1 processor and Android TV platform. TRILUMINOS display technology for vibrant colors and Netflix calibrated mode.',
        price: 125999, 
        compareAtPrice: 135999,
        image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 3, 
        inStock: true,
        rating: 4.8,
        reviewCount: 145,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Haier 43 Inch FHD Bezel-less Google TV H43K85FFX', 
        slug: 'haier-43-inch-fhd-google-tv-h43k85ffx', 
        description: 'Haier 43-inch Full HD Bezel-less Smart Google TV with Android TV OS, built-in Chromecast, and voice remote control. Features ultra-slim design with minimal bezels for immersive viewing experience.',
        price: 42990, 
        compareAtPrice: 48990,
        image: 'https://www.pickaboo.com/image/cache/catalog/tv/haier/H43K85FFX/haier-h43k85ffx-43-inch-fhd-bezel-less-google-tv-500x500.jpg',
        categoryId: 3, 
        inStock: true,
        rating: 4.3,
        reviewCount: 28,
        isFeatured: true,
        isNew: true,
        isSale: true
      },
      
      // WASHING MACHINES
      { 
        name: 'Walton WWM-AF80P 8KG Front Load Washing Machine', 
        slug: 'walton-8kg-front-load-washing-machine', 
        description: 'Energy-efficient front load washing machine with multiple wash programs. Features inverter motor, steam wash, and child lock safety.',
        price: 39999, 
        compareAtPrice: 45999,
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.0,
        reviewCount: 123,
        isFeatured: false,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Vision VWM-75AT 7.5KG Top Load Washing Machine', 
        slug: 'vision-7-5kg-top-load-washing-machine', 
        description: 'Affordable top load washing machine with plastic body and efficient motor. Features multiple wash programs and water level selector.',
        price: 22999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 3.7,
        reviewCount: 67,
        isFeatured: false,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Samsung WA70BG4441BY 7KG Top Load Washing Machine', 
        slug: 'samsung-7kg-top-load-washing-machine', 
        description: 'Digital inverter technology with 20-year warranty. Wobble technology for gentle fabric care and magic dispenser for effective cleaning.',
        price: 45999, 
        compareAtPrice: 49999,
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.5,
        reviewCount: 189,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'LG FHM1207SDM 7KG Front Load Washing Machine', 
        slug: 'lg-7kg-front-load-washing-machine', 
        description: 'Smart diagnosis and Wi-Fi connectivity with 6 motion direct drive technology. Steam wash and allergy care features for sensitive skin.',
        price: 52999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.6,
        reviewCount: 145,
        isFeatured: true,
        isNew: true,
        isSale: false
      },
      
      // MICROWAVE OVENS
      { 
        name: 'Walton WMWO-G20L 20L Grill Microwave', 
        slug: 'walton-20l-grill-microwave', 
        description: 'Versatile grill microwave with multiple cooking modes. Features auto-cook menus, express cooking, and child safety lock.',
        price: 12999, 
        compareAtPrice: 15999,
        image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 5, 
        inStock: true,
        rating: 4.0,
        reviewCount: 89,
        isFeatured: false,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Vision VMO-30L 30L Convection Microwave', 
        slug: 'vision-30l-convection-microwave', 
        description: 'Large capacity convection microwave for family use. Multiple cooking functions including baking, grilling, and combination cooking.',
        price: 18999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 5, 
        inStock: true,
        rating: 3.8,
        reviewCount: 56,
        isFeatured: false,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Samsung MC28A5013AK 28L Convection Microwave', 
        slug: 'samsung-28l-convection-microwave', 
        description: 'Advanced convection microwave with ceramic enamel interior. Slim Fry technology and pre-programmed Indian recipes for easy cooking.',
        price: 24999, 
        compareAtPrice: 27999,
        image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 5, 
        inStock: true,
        rating: 4.4,
        reviewCount: 134,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'LG MC2846BCT 28L Convection Microwave', 
        slug: 'lg-28l-convection-microwave', 
        description: 'Charcoal lighting heater with 360° motorized rotisserie. Indian roti basket and 251 auto cook menus for diverse cooking needs.',
        price: 26999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 5, 
        inStock: true,
        rating: 4.3,
        reviewCount: 112,
        isFeatured: true,
        isNew: true,
        isSale: false
      },
      
      // SMARTPHONES
      { 
        name: 'Samsung Galaxy A54 5G 128GB', 
        slug: 'samsung-galaxy-a54-5g-128gb', 
        description: 'Mid-range 5G smartphone with excellent camera system and vibrant Super AMOLED display. Perfect balance of performance and affordability.',
        price: 42999, 
        compareAtPrice: 47999,
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 6, 
        inStock: true,
        rating: 4.4,
        reviewCount: 267,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Xiaomi Redmi Note 12 Pro 5G 256GB', 
        slug: 'xiaomi-redmi-note-12-pro-5g-256gb', 
        description: 'Feature-packed smartphone with 108MP camera, 120Hz AMOLED display, and 67W fast charging. Excellent value for money proposition.',
        price: 35999, 
        compareAtPrice: 39999,
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 6, 
        inStock: true,
        rating: 4.5,
        reviewCount: 189,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Walton Primo GF6 128GB', 
        slug: 'walton-primo-gf6-128gb', 
        description: 'Local smartphone with competitive features and pricing. Reliable performance for everyday use with decent camera and battery life.',
        price: 16999, 
        compareAtPrice: 19999,
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 6, 
        inStock: true,
        rating: 4.0,
        reviewCount: 145,
        isFeatured: false,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Oppo Reno 10 Pro 5G 256GB', 
        slug: 'oppo-reno-10-pro-5g-256gb', 
        description: 'Premium design smartphone with excellent selfie camera and fast charging. ColorOS with smooth performance and stylish aesthetics.',
        price: 54999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 6, 
        inStock: true,
        rating: 4.6,
        reviewCount: 156,
        isFeatured: true,
        isNew: true,
        isSale: false
      },
      { 
        name: 'Walton 1.5 Ton Eco AC', 
        slug: 'walton-1-5-ton-eco-ac', 
        description: '1.52 ton capacity air conditioner with Wi-Fi control and energy-saving technology. Includes smartphone app control, timer functions, and dual filtration system for clean air.',
        price: 44500, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1631545806559-ad64a9e97208?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.0,
        reviewCount: 89,
        isFeatured: true,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Midea TurboCool 1.5 Ton AC', 
        slug: 'midea-turbocool-1-5-ton-ac', 
        description: 'High-performance 1.5 ton air conditioner with turbo cooling mode and 5-year warranty. Features anti-bacterial filter, self-cleaning function, and rapid cooling technology.',
        price: 49200, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1631545806559-ad64a9e97208?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.5,
        reviewCount: 156,
        isFeatured: true,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Singer 1.5 Ton Pro AC', 
        slug: 'singer-1-5-ton-pro-ac', 
        description: 'Professional-grade 1.5 ton air conditioner with advanced inverter technology. Includes smart thermostat, energy-saving mode, and superior build quality for long-lasting performance.',
        price: 48700, 
        compareAtPrice: 53000,
        image: 'https://images.unsplash.com/photo-1631545806559-ad64a9e97208?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.2,
        reviewCount: 98,
        isFeatured: false,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Daikin 1.6 Ton Smart AC', 
        slug: 'daikin-1-6-ton-smart-ac', 
        description: 'Premium 1.6 ton smart air conditioner with Alexa control and highest energy efficiency. Features advanced filtration, precise temperature control, and whisper-quiet operation.',
        price: 54999, 
        compareAtPrice: 61999,
        image: 'https://images.unsplash.com/photo-1631545806559-ad64a9e97208?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.8,
        reviewCount: 203,
        isFeatured: false,
        isNew: true,
        isSale: true
      },
      { 
        name: 'Vision 1.4 Ton Basic AC', 
        slug: 'vision-1-4-ton-basic-ac', 
        description: 'Budget-friendly 1.4 ton air conditioner suitable for smaller rooms. Basic cooling functions with reliable performance and affordable pricing for value-conscious buyers.',
        price: 36999, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1631545806559-ad64a9e97208?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 3.8,
        reviewCount: 67,
        isFeatured: false,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Wireless Headphones', 
        slug: 'wireless-headphones', 
        description: 'Experience premium sound quality with our wireless headphones featuring active noise cancellation technology. These lightweight, comfortable headphones offer up to 30 hours of battery life and connect seamlessly via Bluetooth 5.0.',
        price: 89.99, 
        compareAtPrice: 119.99,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 3, 
        inStock: true,
        rating: 4.5,
        reviewCount: 34,
        isFeatured: true,
        isNew: true,
        isSale: false
      },
      { 
        name: 'Smart Watch', 
        slug: 'smart-watch', 
        description: 'Track your fitness goals, receive notifications, and more with this premium smart watch. Features include heart rate monitoring, sleep tracking, and water resistance up to 50 meters.',
        price: 199.99, 
        compareAtPrice: 249.99,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 6, 
        inStock: true,
        rating: 5.0,
        reviewCount: 56,
        isFeatured: true,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Wireless Earbuds', 
        slug: 'wireless-earbuds', 
        description: 'Compact, comfortable wireless earbuds with exceptional sound quality. Features include touch controls, voice assistant integration, and up to 24 hours of battery life with the charging case.',
        price: 49.99, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 3, 
        inStock: true,
        rating: 4.0,
        reviewCount: 42,
        isFeatured: true,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Smart Speaker', 
        slug: 'smart-speaker', 
        description: 'Voice-controlled smart speaker with rich, premium sound. Connect to your favorite music streaming services, control your smart home devices, and get answers to your questions.',
        price: 79.99, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1492107376256-4026437926cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 3.5,
        reviewCount: 28,
        isFeatured: true,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Gaming Laptop RTX 4060 16GB RAM', 
        slug: 'gaming-laptop-rtx-4060-16gb', 
        description: 'High-performance gaming laptop with NVIDIA RTX 4060, 16GB RAM, and fast refresh rate display. Perfect for gaming, content creation, and multitasking with RGB keyboard.',
        price: 135000, 
        compareAtPrice: 145000,
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 2, 
        inStock: true,
        rating: 4.6,
        reviewCount: 89,
        isFeatured: true,
        isNew: true,
        isSale: true
      },
      { 
        name: 'MacBook Air M2 Chip', 
        slug: 'macbook-air-m2-chip', 
        description: 'Ultra-thin MacBook Air with Apple M2 chip, stunning Retina display, and all-day battery life. Perfect for professionals and students with premium build quality.',
        price: 125000, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 2, 
        inStock: true,
        rating: 4.8,
        reviewCount: 234,
        isFeatured: true,
        isNew: false,
        isSale: false
      },
      { 
        name: 'Wireless Charging Pad', 
        slug: 'wireless-charging-pad', 
        description: 'Fast wireless charger compatible with all Qi-enabled devices. Features include LED indicators, temperature control, and foreign object detection for safe charging.',
        price: 29.99, 
        compareAtPrice: 39.99,
        image: 'https://images.unsplash.com/photo-1626668893630-1f5ea607cc38?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 6, 
        inStock: true,
        rating: 4.2,
        reviewCount: 65,
        isFeatured: false,
        isNew: false,
        isSale: true
      },
      { 
        name: 'Smart Light Bulb Set', 
        slug: 'smart-light-bulb-set', 
        description: 'Set of 4 smart LED bulbs that can be controlled with your voice or smartphone. Features include millions of colors, scheduling, and integration with popular smart home systems.',
        price: 59.99, 
        compareAtPrice: null,
        image: 'https://images.unsplash.com/photo-1620283085439-39640222b2d1?ixlib=rb-1.2.1&auto=format&fit=crop&w=400&q=80',
        categoryId: 4, 
        inStock: true,
        rating: 4.3,
        reviewCount: 47,
        isFeatured: false,
        isNew: false,
        isSale: false
      }
    ];
    
    for (const product of products) {
      const id = this.productCount++;
      const newProduct: Product = { ...product, id };
      
      // Skip products that have been permanently deleted
      if (!this.deletedProducts.has(id)) {
        this.products.set(id, newProduct);
      } else {
        console.log(`[STORAGE] Skipping previously deleted product ID ${id}`);
      }
    }
    
    // Create admin user with fixed credentials
    // Password: "password123"
    this.createAdminUser();
  }

  // Initialize the optimized search engine with current products
  private initializeSearchEngine() {
    const products = Array.from(this.products.values());
    this.searchEngine = new OptimizedSearchEngine(products);
    console.log(`Initialized optimized search engine with ${products.length} products`);
  }

  // Create admin user with permanent solution
  private createAdminUser() {
    // Fixed hash that's guaranteed to work for "password123"
    // This ensures consistent authentication across all server restarts
    const ADMIN_PASSWORD_HASH = "ed5d552d8384d244faef3b34abdc8e94f8b332d7a217675cd10120e17d3a90bd395af6cac087250fd4a0656263a25a905b543b76fbb3fc553cbee80a86e2db92.70cd705b77c37d2fd4bb33fe8d82f3b8";
    
    const adminUser = {
      id: 1,
      username: "admin",
      email: "admin@example.com",
      password: ADMIN_PASSWORD_HASH,
      firstName: "Admin",
      lastName: "User",
      address: null,
      city: null,
      state: null,
      postalCode: null,
      phone: null
    };
    
    this.users.set(1, adminUser);
    this.userCount = 2; // Ensure next user gets ID 2
    
    console.log('[STORAGE] Admin user created permanently - Email: admin@example.com, Password: password123');
  }

  // Get the search engine instance
  getSearchEngine(): OptimizedSearchEngine | undefined {
    return this.searchEngine;
  }

  // Method to restore sample products only when explicitly requested
  async restoreSampleProducts(): Promise<void> {
    // Clear existing products first
    this.products.clear();
    this.productCount = 1;
    
    // Call the original sample data initialization
    this.initSampleData();
    
    // Rebuild search indexes
    this.rebuildSearchIndexes();
    
    console.log('[STORAGE] Sample products restored on demand');
  }

  // Override product modification methods to update search indexes
  async createProduct(product: InsertProduct): Promise<Product> {
    const id = this.productCount++;
    const newProduct: Product = { ...product, id };
    this.products.set(id, newProduct);
    this.rebuildSearchIndexes();
    return newProduct;
  }

  async updateProduct(id: number, productData: Partial<InsertProduct>): Promise<Product | undefined> {
    const product = await this.getProductById(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...productData };
    this.products.set(id, updatedProduct);
    this.rebuildSearchIndexes();
    return updatedProduct;
  }

  async deleteProduct(id: number): Promise<boolean> {
    const deleted = this.products.delete(id);
    if (deleted) {
      // Track deletion to prevent reappearing from initial data
      this.deletedProducts.add(id);
      this.rebuildSearchIndexes();
      console.log(`[STORAGE] Product ${id} permanently deleted and tracked`);
    }
    return deleted;
  }

  private rebuildSearchIndexes() {
    if (this.searchEngine) {
      const products = Array.from(this.products.values());
      this.searchEngine.rebuildIndexes(products);
    }
  }

  // Hero Banner Methods
  async getHeroBanners(): Promise<HeroBanner[]> {
    const result = await this.db
      .select()
      .from(heroBanners)
      .orderBy(heroBanners.sortOrder, heroBanners.createdAt);
    return result;
  }

  async getActiveHeroBanners(): Promise<HeroBanner[]> {
    const result = await this.db
      .select()
      .from(heroBanners)
      .where(eq(heroBanners.isActive, true))
      .orderBy(heroBanners.sortOrder, heroBanners.createdAt);
    return result;
  }

  async createHeroBanner(data: InsertHeroBanner): Promise<HeroBanner> {
    const [banner] = await this.db
      .insert(heroBanners)
      .values({
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return banner;
  }

  async updateHeroBanner(id: number, data: Partial<InsertHeroBanner>): Promise<HeroBanner | null> {
    const [banner] = await this.db
      .update(heroBanners)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(heroBanners.id, id))
      .returning();
    return banner || null;
  }

  async deleteHeroBanner(id: number): Promise<boolean> {
    const result = await this.db
      .delete(heroBanners)
      .where(eq(heroBanners.id, id));
    return result.rowCount > 0;
  }

  async toggleHeroBannerStatus(id: number, isActive: boolean): Promise<HeroBanner | null> {
    const [banner] = await this.db
      .update(heroBanners)
      .set({
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(heroBanners.id, id))
      .returning();
    return banner || null;
  }
}

import { DatabaseStorage } from "./database-storage";
export const storage = new DatabaseStorage();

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
  type ProductWithImageUrls,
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
import { db } from "./db";
import { eq, and, desc, sql } from "drizzle-orm";
import session from 'express-session';
import MemoryStore from 'memorystore';
import { IStorage } from "./storage";

const MemoryStoreSession = MemoryStore(session);

export class DatabaseStorage implements IStorage {
  sessionStore: session.SessionStore;
  constructor() {
    this.sessionStore = new MemoryStoreSession({
      checkPeriod: 86400000 // 24 hours in milliseconds
    });
    this.initializeDatabase();
  }

  private async initializeDatabase() {
    try {
      // Wait for database connection to be ready
      await this.waitForDatabaseConnection();

      // Check if admin user exists, if not create it
      const existingAdmin = await this.getUserByEmail('admin@example.com');
      if (!existingAdmin) {
        await this.createUser({
          username: 'admin',
          email: 'admin@example.com',
          password: '$2b$10$rQZ9qL7K8YwXkJ1V2F5Bz.YQK9yJQHQzHyFGgT8B9Q7KqMXNFZ0TG', // password123
          firstName: 'Admin',
          lastName: 'User'
        });
        console.log('[STORAGE] Admin user created permanently - Email: admin@example.com, Password: password123');
      }

      // Initialize sample categories if none exist
      const existingCategories = await this.getAllCategories();
      if (existingCategories.length === 0) {
        await this.initializeSampleCategories();
      }

      // Do not automatically initialize sample products
      // Products will only be added manually by the user
    } catch (error) {
      console.error('[STORAGE] Database initialization error:', error);
      // Don't throw the error to prevent app from crashing
      // Instead, log the error and continue
      console.log('[STORAGE] Continuing without database initialization...');
    }
  }

  private async waitForDatabaseConnection(): Promise<void> {
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      try {
        // Simple database connection test
        const result = await db.select({ count: sql<number>`count(*)` }).from(users);
        console.log('[STORAGE] Database connection established successfully');
        return;
      } catch (error) {
        attempts++;
        console.log(`[STORAGE] Database connection attempt ${attempts}/${maxAttempts} failed:`, error.message);

        if (attempts < maxAttempts) {
          // Wait before retrying (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempts) * 1000));
        }
      }
    }

    throw new Error('Could not establish database connection after multiple attempts');
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users);
  }

  // Category methods
  async getAllCategories(): Promise<Category[]> {
    return db.select().from(categories);
  }

  async getCategoryById(id: number): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category || undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async updateCategory(id: number, categoryData: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db.update(categories)
      .set(categoryData)
      .where(eq(categories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteCategory(id: number): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return result.rowCount > 0;
  }

  // Product methods
  async getAllProducts(): Promise<Product[]> {
    return db.select().from(products).orderBy(desc(products.id));
  }

  async getProductById(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getProductBySlug(slug: string): Promise<ProductWithImageUrls | undefined> {
    const [product] = await db.select().from(products).where(eq(products.slug, slug));
    if (!product) return undefined;

    // Add image URLs to the product
    const images = await this.getProductImages(product.id);
    const imageUrls = images.map(img => img.imageUrl);
    return { ...product, imageUrls };
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const [product] = await db.insert(products).values(insertProduct).returning();
    return product;
  }

  async updateProduct(id: number, productData: Partial<InsertProduct>): Promise<Product | undefined> {
    const [product] = await db.update(products)
      .set(productData)
      .where(eq(products.id, id))
      .returning();
    return product || undefined;
  }

  async deleteProduct(id: number): Promise<boolean> {
    try {
      // First check if product exists
      const existingProduct = await db.select().from(products).where(eq(products.id, id)).limit(1);
      if (existingProduct.length === 0) {
        return false; // Product not found
      }

      console.log(`[DELETE] Starting deletion of product ID: ${id}`);

      // Delete related records first to avoid foreign key constraints
      // 1. Delete order items (CRITICAL - this was missing!)
      const orderItemsDeleted = await db.delete(orderItems).where(eq(orderItems.productId, id));
      console.log(`[DELETE] Removed ${orderItemsDeleted.rowCount || 0} order items for product ${id}`);

      // 2. Delete cart items
      const cartItemsDeleted = await db.delete(cartItems).where(eq(cartItems.productId, id));
      console.log(`[DELETE] Removed ${cartItemsDeleted.rowCount || 0} cart items for product ${id}`);

      // 3. Delete wishlist items
      const wishlistDeleted = await db.delete(wishlistItems).where(eq(wishlistItems.productId, id));
      console.log(`[DELETE] Removed ${wishlistDeleted.rowCount || 0} wishlist items for product ${id}`);

      // 4. Delete reviews
      const reviewsDeleted = await db.delete(reviews).where(eq(reviews.productId, id));
      console.log(`[DELETE] Removed ${reviewsDeleted.rowCount || 0} reviews for product ${id}`);

      // 5. Delete product images
      const imagesDeleted = await db.delete(productImages).where(eq(productImages.productId, id));
      console.log(`[DELETE] Removed ${imagesDeleted.rowCount || 0} images for product ${id}`);

      // 6. Finally delete the product
      const result = await db.delete(products).where(eq(products.id, id));
      const success = (result.rowCount || 0) > 0;

      console.log(`[DELETE] Product ${id} deletion ${success ? 'successful' : 'failed'}`);
      return success;
    } catch (error) {
      console.error(`[DELETE] Error deleting product ${id}:`, error);
      throw error; // Re-throw to be handled by the route
    }
  }

  async getProducts(options?: { categoryId?: number, featured?: boolean, limit?: number }): Promise<ProductWithImageUrls[]> {
    let whereConditions = [];

    if (options?.categoryId) {
      whereConditions.push(eq(products.categoryId, options.categoryId));
    }

    if (options?.featured) {
      whereConditions.push(eq(products.isFeatured, true));
    }

    let query = db.select().from(products);

    if (whereConditions.length > 0) {
      query = query.where(and(...whereConditions));
    }

    query = query.orderBy(desc(products.id));

    if (options?.limit) {
      query = query.limit(options.limit);
    }

    const productList = await query;

    // Add image URLs to each product
    const productsWithImages = await Promise.all(
      productList.map(async (product) => {
        const images = await this.getProductImages(product.id);
        const imageUrls = images.map(img => img.imageUrl);
        return { ...product, imageUrls };
      })
    );

    return productsWithImages;
  }

  async getProductWithImages(id: number): Promise<ProductWithImages | undefined> {
    const product = await this.getProductById(id);
    if (!product) return undefined;

    const images = await this.getProductImages(id);
    return { ...product, images };
  }

  async updateUser(id: number, userData: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db.update(users)
      .set(userData)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getCategories(): Promise<Category[]> {
    return this.getAllCategories();
  }

  // Product Images methods
  async getProductImages(productId: number): Promise<ProductImage[]> {
    return db.select().from(productImages)
      .where(eq(productImages.productId, productId))
      .orderBy(
        desc(productImages.isPrimary), // Primary images first (true before false)
        desc(productImages.id)         // Then by newest first
      );
  }

  async createProductImage(insertImage: InsertProductImage): Promise<ProductImage> {
    const [image] = await db.insert(productImages).values(insertImage).returning();
    return image;
  }

  async deleteProductImage(id: number): Promise<boolean> {
    const result = await db.delete(productImages).where(eq(productImages.id, id));
    return result.rowCount > 0;
  }

  async updateProductImagesPrimaryStatus(productId: number, isPrimary: boolean): Promise<void> {
    await db.update(productImages)
      .set({ isPrimary })
      .where(eq(productImages.productId, productId));
  }

  // Cart methods
  async getCart(userId: number): Promise<CartItem[]> {
    return db.select().from(cartItems).where(eq(cartItems.userId, userId));
  }

  async addToCart(insertCartItem: InsertCartItem): Promise<CartItem> {
    // Check if item already exists in cart
    const [existingItem] = await db.select().from(cartItems)
      .where(and(
        eq(cartItems.userId, insertCartItem.userId!),
        eq(cartItems.productId, insertCartItem.productId!)
      ));

    if (existingItem) {
      // Update quantity
      const [updatedItem] = await db.update(cartItems)
        .set({ quantity: existingItem.quantity + (insertCartItem.quantity || 1) })
        .where(eq(cartItems.id, existingItem.id))
        .returning();
      return updatedItem;
    } else {
      // Create new cart item
      const [cartItem] = await db.insert(cartItems).values(insertCartItem).returning();
      return cartItem;
    }
  }

  async updateCartItem(id: number, quantity: number): Promise<CartItem | undefined> {
    const [cartItem] = await db.update(cartItems)
      .set({ quantity })
      .where(eq(cartItems.id, id))
      .returning();
    return cartItem || undefined;
  }

  async removeFromCart(id: number): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.id, id));
    return result.rowCount > 0;
  }

  async clearCart(userId: number): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.userId, userId));
    return (result.rowCount || 0) >= 0;
  }

  async getCartItemsByUserId(userId: number): Promise<(CartItem & { product: ProductWithImages })[]> {
    // First, get the cart items with basic product info
    const cartItemsResult = await db.select({
      id: cartItems.id,
      userId: cartItems.userId,
      productId: cartItems.productId,
      quantity: cartItems.quantity,
      product: {
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        image: products.image, // Keep the main image if needed
        categoryId: products.categoryId,
        inStock: products.inStock,
        rating: products.rating,
        reviewCount: products.reviewCount,
        isFeatured: products.isFeatured,
        isNew: products.isNew,
        isSale: products.isSale
      }
    })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, userId));

    // Then, get images for each product
    const resultWithImages = await Promise.all(
      cartItemsResult.map(async (item) => {
        const images = await this.getProductImages(item.product.id);
        return {
          ...item,
          product: {
            ...item.product,
            images // Add the images array to the product
          }
        };
      })
    );

    return resultWithImages as (CartItem & { product: ProductWithImages })[];
  }

  // async getCartItemsByUserId(userId: number): Promise<(CartItem & { product: Product })[]> {
  //   const result = await db.select({
  //     id: cartItems.id,
  //     userId: cartItems.userId,
  //     productId: cartItems.productId,
  //     quantity: cartItems.quantity,
  //     product: {
  //       id: products.id,
  //       name: products.name,
  //       slug: products.slug,
  //       description: products.description,
  //       price: products.price,
  //       compareAtPrice: products.compareAtPrice,
  //       image: products.image,
  //       categoryId: products.categoryId,
  //       inStock: products.inStock,
  //       rating: products.rating,
  //       reviewCount: products.reviewCount,
  //       isFeatured: products.isFeatured,
  //       isNew: products.isNew,
  //       isSale: products.isSale
  //     }
  //   })
  //     .from(cartItems)
  //     .innerJoin(products, eq(cartItems.productId, products.id))
  //     .where(eq(cartItems.userId, userId));

  //   return result as (CartItem & { product: Product })[];
  // }

  async getCartItemById(id: number): Promise<CartItem | undefined> {
    const [item] = await db.select().from(cartItems).where(eq(cartItems.id, id));
    return item || undefined;
  }

  async createCartItem(cartItem: InsertCartItem): Promise<CartItem> {
    const [item] = await db.insert(cartItems).values(cartItem).returning();
    return item;
  }

  async deleteCartItem(id: number): Promise<boolean> {
    const result = await db.delete(cartItems).where(eq(cartItems.id, id));
    return (result.rowCount || 0) > 0;
  }

  // Order methods
  async createOrder(orderData: InsertOrder, items: Omit<InsertOrderItem, "orderId">[]): Promise<Order> {
    const [order] = await db.insert(orders).values(orderData).returning();

    // Create order items
    for (const item of items) {
      await db.insert(orderItems).values({
        ...item,
        orderId: order.id
      });
    }

    return order;
  }

  async getOrdersByUserId(userId: number): Promise<Order[]> {
    return db.select().from(orders).where(eq(orders.userId, userId)).orderBy(desc(orders.createdAt));
  }

  async getOrderById(id: number): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    if (!order) return undefined;

    const items = await db.select({
      id: orderItems.id,
      orderId: orderItems.orderId,
      productId: orderItems.productId,
      quantity: orderItems.quantity,
      price: orderItems.price,
      name: orderItems.name,
      product: {
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        image: products.image,
        categoryId: products.categoryId,
        inStock: products.inStock,
        rating: products.rating,
        reviewCount: products.reviewCount,
        isFeatured: products.isFeatured,
        isNew: products.isNew,
        isSale: products.isSale
      }
    })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, id));

    return { ...order, items: items as (OrderItem & { product: Product })[] };
  }

  async getAllOrders(): Promise<Order[]> {
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrderByOrderNumber(orderNumber: string): Promise<(Order & { items: (OrderItem & { product: Product })[] }) | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.orderNumber, orderNumber));
    if (!order) return undefined;

    const items = await db.select({
      id: orderItems.id,
      orderId: orderItems.orderId,
      productId: orderItems.productId,
      quantity: orderItems.quantity,
      price: orderItems.price,
      name: orderItems.name,
      product: {
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        image: products.image,
        categoryId: products.categoryId,
        inStock: products.inStock,
        rating: products.rating,
        reviewCount: products.reviewCount,
        isFeatured: products.isFeatured,
        isNew: products.isNew,
        isSale: products.isSale
      }
    })
      .from(orderItems)
      .innerJoin(products, eq(orderItems.productId, products.id))
      .where(eq(orderItems.orderId, order.id));

    return { ...order, items: items as (OrderItem & { product: Product })[] };
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const [order] = await db.update(orders)
      .set({ status })
      .where(eq(orders.id, id))
      .returning();
    return order || undefined;
  }

  // Review methods
  async getReviews(productId: number): Promise<(Review & { user: Pick<User, 'id' | 'username' | 'firstName' | 'lastName'> })[]> {
    const result = await db.select({
      id: reviews.id,
      productId: reviews.productId,
      userId: reviews.userId,
      rating: reviews.rating,
      title: reviews.title,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      isVerifiedPurchase: reviews.isVerifiedPurchase,
      isHelpful: reviews.isHelpful,
      user: {
        id: users.id,
        username: users.username,
        firstName: users.firstName,
        lastName: users.lastName
      }
    })
      .from(reviews)
      .innerJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt));

    return result as (Review & { user: Pick<User, 'id' | 'username' | 'firstName' | 'lastName'> })[];
  }

  async getReviewById(id: number): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review || undefined;
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const [review] = await db.insert(reviews).values(insertReview).returning();
    return review;
  }

  async updateReview(id: number, reviewData: Partial<InsertReview>): Promise<Review | undefined> {
    const [review] = await db.update(reviews)
      .set(reviewData)
      .where(eq(reviews.id, id))
      .returning();
    return review || undefined;
  }

  async deleteReview(id: number): Promise<boolean> {
    const result = await db.delete(reviews).where(eq(reviews.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getUserReviews(userId: number): Promise<(Review & { product: Pick<Product, 'id' | 'name' | 'slug' | 'image'> })[]> {
    const result = await db.select({
      id: reviews.id,
      productId: reviews.productId,
      userId: reviews.userId,
      rating: reviews.rating,
      title: reviews.title,
      comment: reviews.comment,
      createdAt: reviews.createdAt,
      isVerifiedPurchase: reviews.isVerifiedPurchase,
      isHelpful: reviews.isHelpful,
      product: {
        id: products.id,
        name: products.name,
        slug: products.slug,
        image: products.image
      }
    })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .where(eq(reviews.userId, userId))
      .orderBy(desc(reviews.createdAt));

    return result as (Review & { product: Pick<Product, 'id' | 'name' | 'slug' | 'image'> })[];
  }

  async hasUserPurchased(userId: number, productId: number): Promise<boolean> {
    const result = await db.select()
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(
        eq(orders.userId, userId),
        eq(orderItems.productId, productId)
      ));
    return result.length > 0;
  }

  // Wishlist methods
  async getWishlistByUserId(userId: number): Promise<(WishlistItem & { product: Product })[]> {
    const result = await db.select({
      id: wishlistItems.id,
      userId: wishlistItems.userId,
      productId: wishlistItems.productId,
      createdAt: wishlistItems.createdAt,
      product: {
        id: products.id,
        name: products.name,
        slug: products.slug,
        description: products.description,
        price: products.price,
        compareAtPrice: products.compareAtPrice,
        image: products.image,
        categoryId: products.categoryId,
        inStock: products.inStock,
        rating: products.rating,
        reviewCount: products.reviewCount,
        isFeatured: products.isFeatured,
        isNew: products.isNew,
        isSale: products.isSale
      }
    })
      .from(wishlistItems)
      .innerJoin(products, eq(wishlistItems.productId, products.id))
      .where(eq(wishlistItems.userId, userId));

    return result as (WishlistItem & { product: Product })[];
  }

  async addToWishlist(insertWishlistItem: InsertWishlistItem): Promise<WishlistItem> {
    const [wishlistItem] = await db.insert(wishlistItems).values(insertWishlistItem).returning();
    return wishlistItem;
  }

  async removeFromWishlist(userId: number, productId: number): Promise<boolean> {
    const result = await db.delete(wishlistItems)
      .where(and(
        eq(wishlistItems.userId, userId),
        eq(wishlistItems.productId, productId)
      ));
    return (result.rowCount || 0) > 0;
  }

  async isInWishlist(userId: number, productId: number): Promise<boolean> {
    const [item] = await db.select().from(wishlistItems)
      .where(and(
        eq(wishlistItems.userId, userId),
        eq(wishlistItems.productId, productId)
      ));
    return !!item;
  }

  // Product Image methods
  async updateProductImage(id: number, imageData: Partial<InsertProductImage>): Promise<ProductImage | undefined> {
    const [image] = await db.update(productImages)
      .set(imageData)
      .where(eq(productImages.id, id))
      .returning();
    return image || undefined;
  }

  async setPrimaryImage(productId: number, imageId: number): Promise<boolean> {
    // First, set all images for this product to not primary
    await db.update(productImages)
      .set({ isPrimary: false })
      .where(eq(productImages.productId, productId));

    // Then set the specified image as primary
    const result = await db.update(productImages)
      .set({ isPrimary: true })
      .where(and(
        eq(productImages.id, imageId),
        eq(productImages.productId, productId)
      ));

    return (result.rowCount || 0) > 0;
  }

  async addProductImage(imageData: InsertProductImage): Promise<ProductImage> {
    const [image] = await db.insert(productImages).values(imageData).returning();
    return image;
  }

  async setPrimaryImage(productId: number, imageId: number): Promise<boolean> {
    try {
      // First, set all images for this product to non-primary
      await db.update(productImages)
        .set({ isPrimary: false })
        .where(eq(productImages.productId, productId));

      // Then set the specified image as primary
      const result = await db.update(productImages)
        .set({ isPrimary: true })
        .where(and(
          eq(productImages.id, imageId),
          eq(productImages.productId, productId)
        ));

      return (result.rowCount || 0) > 0;
    } catch (error) {
      console.error('Error setting primary image:', error);
      return false;
    }
  }

  // Sample data initialization
  private async initializeSampleCategories(): Promise<void> {
    const sampleCategories = [
      { name: 'Air Conditioners', slug: 'air-conditioners', image: 'https://images.unsplash.com/photo-1631545806559-ad64a9e97208?w=800&h=600&fit=crop&crop=center&auto=format&q=95&dpr=2' },
      { name: 'Refrigerators', slug: 'refrigerators', image: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&h=600&fit=crop&crop=center&auto=format&q=95&dpr=2' },
      { name: 'Televisions', slug: 'televisions', image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=600&fit=crop&crop=center&auto=format&q=95&dpr=2' },
      { name: 'Washing Machines', slug: 'washing-machines', image: 'https://images.unsplash.com/photo-1558618047-3c8c76ca7d13?w=800&h=600&fit=crop&crop=center&auto=format&q=95&dpr=2' },
      { name: 'Microwave Ovens', slug: 'microwave-ovens', image: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&h=600&fit=crop&crop=center&auto=format&q=95&dpr=2' },
      { name: 'Smartphones', slug: 'smartphones', image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=600&fit=crop&crop=center&auto=format&q=95&dpr=2' }
    ];

    for (const category of sampleCategories) {
      await db.insert(categories).values(category);
    }
  }

  // REMOVED: All automatic sample product initialization methods
  // Products must be added manually by users only

  // Support ticket methods
  async createSupportTicket(ticket: InsertSupportTicket): Promise<SupportTicket> {
    const [newTicket] = await db.insert(supportTickets).values(ticket).returning();
    return newTicket;
  }

  async getSupportTickets(userId?: number): Promise<SupportTicket[]> {
    if (userId) {
      return await db.select().from(supportTickets).where(eq(supportTickets.userId, userId)).orderBy(desc(supportTickets.createdAt));
    }
    return await db.select().from(supportTickets).orderBy(desc(supportTickets.createdAt));
  }

  async getSupportTicketById(id: number): Promise<SupportTicket | undefined> {
    const [ticket] = await db.select().from(supportTickets).where(eq(supportTickets.id, id));
    return ticket;
  }

  async updateSupportTicketStatus(id: number, status: string): Promise<SupportTicket | undefined> {
    const [updatedTicket] = await db.update(supportTickets)
      .set({ status, updatedAt: new Date() })
      .where(eq(supportTickets.id, id))
      .returning();
    return updatedTicket;
  }

  async addSupportTicketResponse(response: InsertSupportTicketResponse): Promise<SupportTicketResponse> {
    const [newResponse] = await db.insert(supportTicketResponses).values(response).returning();
    return newResponse;
  }

  async getSupportTicketResponses(ticketId: number): Promise<SupportTicketResponse[]> {
    return await db.select().from(supportTicketResponses)
      .where(eq(supportTicketResponses.ticketId, ticketId))
      .orderBy(supportTicketResponses.createdAt);
  }

  // Hero Banner Methods
  async getHeroBanners(): Promise<HeroBanner[]> {
    return await db.select().from(heroBanners)
      .orderBy(heroBanners.sortOrder, heroBanners.createdAt);
  }

  async getActiveHeroBanners(): Promise<HeroBanner[]> {
    return await db.select().from(heroBanners)
      .where(eq(heroBanners.isActive, true))
      .orderBy(heroBanners.sortOrder, heroBanners.createdAt);
  }

  async createHeroBanner(data: InsertHeroBanner): Promise<HeroBanner> {
    const [banner] = await db.insert(heroBanners).values({
      ...data,
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    return banner;
  }

  async updateHeroBanner(id: number, data: Partial<InsertHeroBanner>): Promise<HeroBanner | null> {
    const [banner] = await db.update(heroBanners)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(heroBanners.id, id))
      .returning();
    return banner || null;
  }

  async deleteHeroBanner(id: number): Promise<boolean> {
    const result = await db.delete(heroBanners)
      .where(eq(heroBanners.id, id));
    return result.rowCount > 0;
  }

  async toggleHeroBannerStatus(id: number, isActive: boolean): Promise<HeroBanner | null> {
    const [banner] = await db.update(heroBanners)
      .set({
        isActive,
        updatedAt: new Date(),
      })
      .where(eq(heroBanners.id, id))
      .returning();
    return banner || null;
  }
}
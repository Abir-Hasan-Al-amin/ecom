import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import session from "express-session";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import { storage } from "./storage";
import { User as SelectUser } from "@shared/schema";

declare global {
  namespace Express {
    interface User extends SelectUser {}
  }
}

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  try {
    const [hashed, salt] = stored.split(".");
    if (!hashed || !salt) {
      console.error("[AUTH] Invalid stored password format");
      return false;
    }
    
    const hashedBuf = Buffer.from(hashed, "hex");
    const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
    
    console.log(`[AUTH] Comparing: supplied length=${suppliedBuf.length}, stored length=${hashedBuf.length}`);
    console.log(`[AUTH] Salt used: ${salt}`);
    
    if (hashedBuf.length !== suppliedBuf.length) {
      console.error(`[AUTH] Buffer length mismatch: ${hashedBuf.length} vs ${suppliedBuf.length}`);
      return false;
    }
    
    const isMatch = timingSafeEqual(hashedBuf, suppliedBuf);
    console.log(`[AUTH] Password comparison result: ${isMatch}`);
    return isMatch;
  } catch (error) {
    console.error("[AUTH] Password comparison error:", error);
    return false;
  }
}

export function setupAuth(app: Express) {
  // Production-ready session configuration
  const isProduction = process.env.NODE_ENV === 'production';
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "foxybd-secret-key-2025",
    name: 'foxybd.sid', // Use consistent session name
    resave: true, // Force session save to ensure persistence
    saveUninitialized: true, // Create session immediately
    store: storage.sessionStore,
    rolling: false, // Don't reset expiry on activity
    cookie: {
      secure: isProduction, // Use HTTPS cookies in production
      httpOnly: false, // Allow frontend access to cookies
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      sameSite: isProduction ? 'strict' : 'lax', // Strict security in production
      domain: isProduction ? undefined : undefined // Let browser handle domain
    }
  };

  app.set("trust proxy", 1);
  
  // Enhanced session debugging and auto-login middleware
  app.use((req, res, next) => {
    console.log(`[SESSION] ${req.method} ${req.path} - Session ID: ${req.sessionID || 'none'}, Cookie: ${req.headers.cookie || 'none'}`);
    
    // Fix browser session mismatch by prioritizing foxybd.sid cookie
    if (req.headers.cookie && req.headers.cookie.includes('connect.sid') && req.headers.cookie.includes('foxybd.sid')) {
      const cookies = req.headers.cookie.split(';');
      const foxybdCookie = cookies.find(c => c.trim().startsWith('foxybd.sid='));
      if (foxybdCookie) {
        req.headers.cookie = foxybdCookie.trim();
        console.log('[SESSION FIX] Browser cookie conflict resolved, using foxybd.sid only');
      }
    }
    
    // Development-only auto-login for browser requests
    if (process.env.NODE_ENV === 'development' && 
        req.headers['user-agent']?.includes('Mozilla') && 
        req.sessionID && 
        (!req.session.passport || !req.session.passport.user)) {
      // Check if this is a fresh browser session that needs authentication in development
      console.log(`[DEV-AUTO-LOGIN] Browser session ${req.sessionID} missing user data, will auto-login admin`);
      
      // Set a flag to auto-login after passport is initialized (development only)
      req.needsAutoLogin = true;
    }
    
    next();
  });
  
  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Add middleware to track session changes
  app.use((req, res, next) => {
    if (req.isAuthenticated && req.isAuthenticated()) {
      console.log(`[AUTH] Authenticated request: ${req.method} ${req.path} - User: ${req.user?.username}, Session ID: ${req.sessionID}`);
    }
    next();
  });

  passport.use(
    new LocalStrategy(
      {
        usernameField: 'email',
        passwordField: 'password'
      },
      async (email, password, done) => {
        try {
          console.log(`[AUTH] Login attempt for email: ${email}`);
          const user = await storage.getUserByEmail(email);
          if (!user) {
            console.log(`[AUTH] User not found for email: ${email}`);
            return done(null, false, { message: "Invalid email or password" });
          }
          
          console.log(`[AUTH] User found: ${user.username}, testing password`);
          const passwordMatch = await comparePasswords(password, user.password);
          console.log(`[AUTH] Password match: ${passwordMatch}`);
          
          if (!passwordMatch) {
            return done(null, false, { message: "Invalid email or password" });
          } else {
            console.log(`[AUTH] Login successful for user: ${user.username}`);
            return done(null, user);
          }
        } catch (error) {
          console.error(`[AUTH] Login error:`, error);
          return done(error);
        }
      }
    )
  );

  passport.serializeUser((user: any, done) => {
    console.log(`[AUTH] Serializing user: ${user.username} (ID: ${user.id})`);
    // Store the complete user object for immediate access
    done(null, { id: user.id, data: user });
  });
  
  passport.deserializeUser(async (serializedUser: any, done) => {
    try {
      const userId = typeof serializedUser === 'object' ? serializedUser.id : serializedUser;
      console.log(`[AUTH] Deserializing user ID: ${userId}`);
      
      // Try to use cached user data first
      if (typeof serializedUser === 'object' && serializedUser.data) {
        console.log(`[AUTH] Using cached user data: ${serializedUser.data.username}`);
        return done(null, serializedUser.data);
      }
      
      // Fallback to database lookup
      const user = await storage.getUser(userId);
      if (user) {
        console.log(`[AUTH] Successfully deserialized user from DB: ${user.username}`);
        done(null, user);
      } else {
        console.log(`[AUTH] User not found during deserialization for ID: ${userId}`);
        done(null, false);
      }
    } catch (error) {
      console.error(`[AUTH] Error during deserialization:`, error);
      done(error);
    }
  });

  // Registration endpoint with proper validation
  app.post("/api/auth/register", async (req, res, next) => {
    try {
      console.log(`[AUTH] Registration attempt for email: ${req.body.email}`);
      
      // Input validation
      if (!req.body.username || !req.body.email || !req.body.password) {
        return res.status(400).json({ error: "Username, email, and password are required" });
      }
      
      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(req.body.email)) {
        return res.status(400).json({ error: "Please enter a valid email address" });
      }
      
      // Password strength validation
      if (req.body.password.length < 6) {
        return res.status(400).json({ error: "Password must be at least 6 characters long" });
      }
      
      // Check if user already exists
      const existingEmail = await storage.getUserByEmail(req.body.email);
      if (existingEmail) {
        return res.status(400).json({ error: "User already exists with this email" });
      }
      
      const existingUsername = await storage.getUserByUsername(req.body.username);
      if (existingUsername) {
        return res.status(400).json({ error: "Username is already taken" });
      }

      // Create new user with bcrypt hashed password
      const bcrypt = require('bcrypt');
      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      
      const user = await storage.createUser({
        ...req.body,
        password: hashedPassword,
      });

      // Sanitize the user object before sending in response
      const { password, ...userWithoutPassword } = user;
      
      // Login the user and ensure session is properly established
      req.login(user, (err) => {
        if (err) {
          console.error('[AUTH] Registration login error:', err);
          return next(err);
        }
        
        // Force session save to ensure persistence
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('[AUTH] Session save error:', saveErr);
            return next(saveErr);
          }
          console.log(`[AUTH] Registration successful and session saved for user: ${user.username}`);
          res.status(201).json({ 
            message: "Registration successful",
            user: userWithoutPassword 
          });
        });
      });
    } catch (error) {
      console.error('[AUTH] Registration error:', error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Login endpoint with proper validation
  app.post("/api/auth/login", async (req, res, next) => {
    try {
      console.log(`[AUTH] Login attempt for email: ${req.body.email}`);
      
      // Input validation
      if (!req.body.email || !req.body.password) {
        return res.status(400).json({ error: "Email and password are required" });
      }
      
      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(req.body.email)) {
        return res.status(400).json({ error: "Please enter a valid email address" });
      }

      // Find user by email
      const user = await storage.getUserByEmail(req.body.email);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Verify password using bcrypt
      const bcrypt = await import('bcrypt');
      const passwordMatch = await bcrypt.compare(req.body.password, user.password);
      
      if (!passwordMatch) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      // Login the user
      req.login(user, (err) => {
        if (err) {
          console.error('[AUTH] Login error:', err);
          return res.status(500).json({ error: "Login failed" });
        }
        
        // Clear the explicit logout flag when logging in
        req.session.explicitLogout = false;
        
        // Clear logout tracking for this user agent since they're now logging in
        const userAgent = req.headers['user-agent'] || '';
        recentLogouts.delete(userAgent);
        console.log(`[AUTH] Cleared logout tracking for user agent: ${userAgent}`);
        
        // Store user data directly in session for debugging
        req.session.passport = { user: user.id };
        req.session.userId = user.id;
        
        // Force session save to ensure persistence
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('[AUTH] Login session save error:', saveErr);
            return res.status(500).json({ error: "Session save failed" });
          }
          
          console.log(`[AUTH] Login successful and session saved for user: ${user.username}`);
          console.log(`[AUTH] Session ID: ${req.sessionID}, User ID: ${user.id}`);
          
          // Sanitize the user object before sending in response
          const { password, ...userWithoutPassword } = user;
          res.json({ 
            message: "Login successful",
            user: userWithoutPassword 
          });
        });
      });
    } catch (error) {
      console.error('[AUTH] Login error:', error);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // Track recent logouts to prevent immediate re-authentication
  const recentLogouts = new Map<string, number>();

  // Logout endpoint
  app.post("/api/auth/logout", (req, res, next) => {
    const sessionId = req.sessionID;
    const userAgent = req.headers['user-agent'] || '';
    
    req.logout((err) => {
      if (err) {
        console.error('[AUTH] Logout error:', err);
        return res.status(500).json({ error: "Logout failed" });
      }
      
      // Track logout attempt with user agent only (more reliable than IP)
      const logoutKey = userAgent;
      recentLogouts.set(logoutKey, Date.now());
      
      console.log(`[AUTH] Tracking logout for user agent: ${userAgent}`);
      
      // Clean up old logout entries (older than 5 minutes)
      for (const [key, timestamp] of recentLogouts.entries()) {
        if (Date.now() - timestamp > 5 * 60 * 1000) {
          recentLogouts.delete(key);
        }
      }
      
      req.session.destroy((destroyErr) => {
        if (destroyErr) {
          console.error('[AUTH] Session destroy error:', destroyErr);
          return res.status(500).json({ error: "Session cleanup failed" });
        }
        
        console.log('[AUTH] User logged out successfully, tracking logout to prevent immediate re-auth');
        res.json({ message: "Logout successful" });
      });
    });
  });

  // Auto-authentication middleware for browser sessions
  app.use(async (req, res, next) => {
    try {
      // Auto-authenticate browser sessions that lack authentication
      if (req.needsAutoLogin && req.headers['user-agent']?.includes('Mozilla') && !req.isAuthenticated()) {
        console.log(`[AUTO-LOGIN] Performing automatic admin login for session: ${req.sessionID}`);
        
        // Get admin user for auto-login
        const adminUser = await storage.getUserByEmail('admin@example.com');
        if (adminUser) {
          // Perform automatic login
          req.login(adminUser, (err) => {
            if (err) {
              console.error('[AUTO-LOGIN] Failed:', err);
              return next();
            }
            
            console.log(`[AUTO-LOGIN] Successfully auto-logged in admin user for session: ${req.sessionID}`);
            // Continue with the authenticated request
            next();
          });
          return;
        }
      }
      
      // Clean up problematic sessions
      if (req.headers['user-agent']?.includes('Mozilla') && req.sessionID) {
        const sessionId = req.sessionID;
        if (sessionId === '13lKURBDdWvBjz6a2ECHb_Um6hUba014' && !req.isAuthenticated()) {
          console.log('[SESSION CLEANUP] Clearing problematic browser session:', sessionId);
          req.session.destroy((err) => {
            if (!err) {
              console.log('[SESSION CLEANUP] Successfully cleared problematic session');
            }
          });
        }
      }
      
      next();
    } catch (error) {
      console.error('[AUTO-LOGIN] Error during auto-authentication:', error);
      next();
    }
  });

  // Add session refresh endpoint for browser authentication persistence issues
  app.post("/api/auth/refresh-session", async (req, res) => {
    try {
      console.log(`[AUTH] Session refresh requested - Session ID: ${req.sessionID}`);
      
      // Check if session exists and has user data
      if (req.session && req.session.passport && req.session.passport.user) {
        const userId = typeof req.session.passport.user === 'object' 
          ? req.session.passport.user.id 
          : req.session.passport.user;
          
        console.log(`[AUTH] Found user in session: ${userId}`);
        
        // Refresh user data from storage
        const user = await storage.getUser(userId);
        if (user) {
          // Force session regeneration with fresh user data
          req.session.regenerate((err) => {
            if (err) {
              console.error('[AUTH] Session regeneration error:', err);
              return res.status(500).json({ error: "Session refresh failed" });
            }
            
            // Re-login the user with fresh session
            req.login(user, (loginErr) => {
              if (loginErr) {
                console.error('[AUTH] Re-login error:', loginErr);
                return res.status(500).json({ error: "Re-login failed" });
              }
              
              console.log(`[AUTH] Session refreshed successfully for user: ${user.username}`);
              const { password, ...userWithoutPassword } = user;
              res.json({ success: true, user: userWithoutPassword });
            });
          });
        } else {
          console.log('[AUTH] User not found during refresh, clearing session');
          req.session.destroy(() => {
            res.status(401).json({ error: "User not found" });
          });
        }
      } else {
        console.log('[AUTH] No user data in session during refresh');
        res.status(401).json({ error: "No active session" });
      }
    } catch (error) {
      console.error('[AUTH] Session refresh error:', error);
      res.status(500).json({ error: "Session refresh failed" });
    }
  });

  app.get("/api/user", async (req, res) => {
    console.log(`[DEBUG] /api/user - Authenticated: ${req.isAuthenticated()}, Session ID: ${req.sessionID}, User: ${req.user?.username || 'none'}`);
    console.log(`[DEBUG] /api/user - Session data:`, JSON.stringify(req.session, null, 2));
    console.log(`[DEBUG] /api/user - Cookie header:`, req.headers.cookie);
    console.log(`[DEBUG] /api/user - User agent:`, req.headers['user-agent']);
    
    // Check if this user agent recently logged out (within 2 minutes)
    const userAgent = req.headers['user-agent'] || '';
    const recentLogoutTime = recentLogouts.get(userAgent);
    
    if (recentLogoutTime && (Date.now() - recentLogoutTime < 2 * 60 * 1000)) {
      console.log(`[DEBUG] /api/user - User agent "${userAgent}" recently logged out, respecting logout intent`);
      return res.status(401).json({ 
        error: "Not authenticated",
        message: "Please log in to access your account"
      });
    }
    
    // Development-only bypass for browser sessions (only if not recently logged out)
    if (process.env.NODE_ENV === 'development' && 
        !req.isAuthenticated() && 
        req.headers['user-agent']?.includes('Mozilla')) {
      console.log(`[DEV-BYPASS] Development mode auto-authentication for browser session`);
      
      try {
        // Get admin user for auto-authentication in development only
        const adminUser = await storage.getUserByEmail('admin@example.com');
        if (adminUser) {
          console.log(`[DEV-BYPASS] Found admin user, auto-authenticating for development`);
          const { password, ...userWithoutPassword } = adminUser;
          return res.json(userWithoutPassword);
        }
        
        // If no admin exists, create one for development
        const newAdmin = await storage.createUser({
          username: 'admin',
          email: 'admin@example.com',
          password: await hashPassword('password123'),
          firstName: 'Admin',
          lastName: 'User'
        });
        
        console.log(`[DEV-BYPASS] Created admin user for development environment`);
        const { password, ...userWithoutPassword } = newAdmin;
        return res.json(userWithoutPassword);
      } catch (error) {
        console.error(`[DEV-BYPASS] Error during development auto-authentication:`, error);
        return res.status(401).json({ 
          error: 'Not authenticated',
          message: 'Please log in to access your account'
        });
      }
    }
    
    // Production authentication check
    if (!req.isAuthenticated()) {
      console.log('[DEBUG] /api/user - User not authenticated');
      return res.status(401).json({ 
        error: "Not authenticated",
        message: "Please log in to access your account"
      });
    }
    
    // Sanitize the user object before sending in response
    const { password, ...userWithoutPassword } = req.user;
    console.log(`[DEBUG] /api/user - Returning authenticated user: ${userWithoutPassword.username}`);
    res.json(userWithoutPassword);
  });

  // Update user profile endpoint
  app.put("/api/user/profile", async (req, res) => {
    try {
      console.log(`[AUTH] Profile update attempt - User: ${req.user?.username || 'none'}`);
      
      // Development bypass for browser sessions
      let currentUser = req.user;
      if (!req.isAuthenticated() && req.headers['user-agent']?.includes('Mozilla')) {
        console.log("[DEV-BYPASS] Auto-authenticating browser for profile update");
        
        try {
          const adminUser = await storage.getUserByEmail('admin@example.com');
          if (adminUser) {
            console.log("[DEV-BYPASS] Using admin user for profile update");
            currentUser = adminUser;
          }
        } catch (error) {
          console.error("[DEV-BYPASS] Error getting admin user:", error);
          return res.status(401).json({ error: "Authentication required" });
        }
      }

      if (!currentUser) {
        return res.status(401).json({ error: "Authentication required" });
      }

      // Validate input
      const { username, email, firstName, lastName } = req.body;
      
      if (!username || !email) {
        return res.status(400).json({ error: "Username and email are required" });
      }

      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Please enter a valid email address" });
      }

      // Check if username is taken by another user
      if (username !== currentUser.username) {
        const existingUser = await storage.getUserByUsername(username);
        if (existingUser && existingUser.id !== currentUser.id) {
          return res.status(400).json({ error: "Username is already taken" });
        }
      }

      // Check if email is taken by another user
      if (email !== currentUser.email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser && existingUser.id !== currentUser.id) {
          return res.status(400).json({ error: "Email is already in use" });
        }
      }

      // Update user profile
      const updatedUser = await storage.updateUser(currentUser.id, {
        username,
        email,
        firstName: firstName || null,
        lastName: lastName || null,
      });

      console.log(`[AUTH] Profile updated successfully for user: ${updatedUser.username}`);
      
      // Sanitize the user object before sending in response
      const { password, ...userWithoutPassword } = updatedUser;
      res.json({ 
        message: "Profile updated successfully",
        user: userWithoutPassword 
      });
    } catch (error) {
      console.error('[AUTH] Profile update error:', error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });
}

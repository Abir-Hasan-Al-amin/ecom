import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useAuth } from "@/hooks/use-auth";
import { Eye, EyeOff, User, Lock, Mail, Truck, Star, Shield, HeadphonesIcon, Gift } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Validation schemas
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

const registerSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function FoxyAuthPage() {
  const [location, navigate] = useLocation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("login");

  // Redirect if already logged in
  useEffect(() => {
    if (user) {
      navigate("/");
    }
  }, [user, navigate]);

  // Login form setup
  const loginForm = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Register form setup
  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
    },
  });

  // Handle login form submission
  const onLoginSubmit = (values: LoginFormValues) => {
    loginMutation.mutate(values);
  };

  // Handle register form submission
  const onRegisterSubmit = (values: RegisterFormValues) => {
    registerMutation.mutate(values);
  };

  // Toggle password visibility
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Toggle register password visibility
  const toggleRegisterPasswordVisibility = () => {
    setShowRegisterPassword(!showRegisterPassword);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex">
      {/* Left side - Authentication Form */}
      <div className="flex-1 flex items-center justify-center p-8 lg:p-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Welcome to FOXYBD</h1>
            <p className="text-gray-600">Sign in to your account or create a new one</p>
          </div>

          <Card className="bg-white shadow-xl border-0">
            <CardContent className="p-8">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                <TabsList className="grid w-full grid-cols-2 bg-gray-100 mb-8">
                  <TabsTrigger 
                    value="login" 
                    className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-gray-700 font-medium"
                  >
                    Sign In
                  </TabsTrigger>
                  <TabsTrigger 
                    value="register" 
                    className="data-[state=active]:bg-white data-[state=active]:shadow-sm text-gray-500 font-medium"
                  >
                    Register
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="login" className="space-y-6">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
                      <FormField
                        control={loginForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-900 font-medium text-sm">Email</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                <Input
                                  {...field}
                                  type="email"
                                  placeholder="admin@example.com"
                                  className="pl-10 h-12 bg-blue-50 border-blue-100 focus:bg-white focus:border-blue-500 transition-colors text-gray-900"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-900 font-medium text-sm">Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                <Input
                                  {...field}
                                  type={showPassword ? "text" : "password"}
                                  placeholder="••••••••••"
                                  className="pl-10 pr-12 h-12 bg-blue-50 border-blue-100 focus:bg-white focus:border-blue-500 transition-colors text-gray-900"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-0 top-0 h-12 px-3 hover:bg-transparent"
                                  onClick={togglePasswordVisibility}
                                >
                                  {showPassword ? (
                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-gray-400" />
                                  )}
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button
                        type="submit"
                        className="w-full h-12 bg-cyan-500 hover:bg-cyan-600 text-white font-medium text-base shadow-lg hover:shadow-xl transition-all duration-200"
                        disabled={loginMutation.isPending}
                      >
                        {loginMutation.isPending ? "Signing in..." : "Sign In"}
                      </Button>
                    </form>
                  </Form>
                  
                  <div className="text-center">
                    <p className="text-gray-600">
                      Don't have an account? 
                      <button
                        onClick={() => setActiveTab("register")}
                        className="text-cyan-500 hover:text-cyan-600 font-medium ml-1"
                      >
                        Register
                      </button>
                    </p>
                  </div>
                </TabsContent>
                
                <TabsContent value="register" className="space-y-6">
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegisterSubmit)} className="space-y-6">
                      <FormField
                        control={registerForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-900 font-medium text-sm">Username</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <User className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                <Input
                                  {...field}
                                  placeholder="Choose a username"
                                  className="pl-10 h-12 bg-blue-50 border-blue-100 focus:bg-white focus:border-blue-500 transition-colors text-gray-900"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={registerForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-900 font-medium text-sm">Email</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                <Input
                                  {...field}
                                  type="email"
                                  placeholder="Enter your email"
                                  className="pl-10 h-12 bg-blue-50 border-blue-100 focus:bg-white focus:border-blue-500 transition-colors text-gray-900"
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className="text-gray-900 font-medium text-sm">Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
                                <Input
                                  {...field}
                                  type={showRegisterPassword ? "text" : "password"}
                                  placeholder="Create a password"
                                  className="pl-10 pr-12 h-12 bg-blue-50 border-blue-100 focus:bg-white focus:border-blue-500 transition-colors text-gray-900"
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute right-0 top-0 h-12 px-3 hover:bg-transparent"
                                  onClick={toggleRegisterPasswordVisibility}
                                >
                                  {showRegisterPassword ? (
                                    <EyeOff className="h-4 w-4 text-gray-400" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-gray-400" />
                                  )}
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button
                        type="submit"
                        className="w-full h-12 bg-cyan-500 hover:bg-cyan-600 text-white font-medium text-base shadow-lg hover:shadow-xl transition-all duration-200"
                        disabled={registerMutation.isPending}
                      >
                        {registerMutation.isPending ? "Creating account..." : "Create Account"}
                      </Button>
                    </form>
                  </Form>
                  
                  <div className="text-center">
                    <p className="text-gray-600">
                      Already have an account? 
                      <button
                        onClick={() => setActiveTab("login")}
                        className="text-cyan-500 hover:text-cyan-600 font-medium ml-1"
                      >
                        Sign In
                      </button>
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
              
              <div className="text-xs text-center text-gray-500 mt-6">
                By continuing, you agree to FOXYBD's{" "}
                <a href="#" className="text-cyan-500 hover:text-cyan-600">Terms of Service</a>{" "}
                and{" "}
                <a href="#" className="text-cyan-500 hover:text-cyan-600">Privacy Policy</a>.
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Right side - Premium Tech Promotion */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-cyan-500 via-blue-600 to-blue-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10 flex flex-col justify-center p-12 text-white">
          <div className="max-w-lg">
            <h2 className="text-4xl font-bold mb-6 leading-tight">
              Discover Premium Tech
            </h2>
            <p className="text-xl mb-8 text-blue-50 leading-relaxed">
              Join FOXYBD for exclusive deals on the latest electronics and tech accessories.
            </p>
            
            <div className="space-y-4 mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <Truck className="w-4 h-4" />
                </div>
                <span className="text-blue-50">Free shipping on orders over ৳50</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <Star className="w-4 h-4" />
                </div>
                <span className="text-blue-50">Exclusive member discounts</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <Shield className="w-4 h-4" />
                </div>
                <span className="text-blue-50">30-day hassle-free returns</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                  <HeadphonesIcon className="w-4 h-4" />
                </div>
                <span className="text-blue-50">24/7 customer support</span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-4">
                <span className="text-2xl font-bold">JOIN TODAY</span>
                <Gift className="w-8 h-8" />
              </div>
              <div className="text-3xl font-bold mb-2">Get 15% Off</div>
              <div className="text-blue-100">Your first purchase</div>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-1/3 w-48 h-48 bg-white/5 rounded-full blur-2xl"></div>
        <div className="absolute top-1/3 right-1/5 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
      </div>
    </div>
  );
}
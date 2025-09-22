import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { CartProvider } from "@/contexts/cart-context";
import { ProtectedRoute } from "./lib/protected-route";
import { usePageTracking } from "@/hooks/use-analytics";
import Header from "@/components/Header";

import HomePage from "@/pages/home-page";
import ProductListingPage from "@/pages/product-listing-page";
import ProductDetailPage from "@/pages/product-detail-page";
import CategoryPage from "@/pages/category-page";
import BrandPage from "@/pages/brand-page";
import CheckoutPage from "@/pages/checkout-page";
import CheckoutTestPage from "@/pages/CheckoutTestPage";
import AccountPage from "@/pages/AccountPage";
import DashboardPage from "@/pages/dashboard-page";
import AdminPage from "@/pages/admin-page";
import FoxyAuthPage from "@/pages/FoxyAuthPage";
import SearchPage from "@/pages/SearchPage";
import WishlistPage from "@/pages/WishlistPage";
import MyReviewsPage from "@/pages/my-reviews-page";
import TrackOrderPage from "@/pages/track-order-page";
import NotFound from "@/pages/not-found";
import MainLayout from "@/layouts/MainLayout";
import PaymentResultPage from "./pages/PaymentResultPage";

function Router() {
  // Track page views automatically
  usePageTracking();

  return (
    <Switch>
      <Route path="/">
        <MainLayout>
          <HomePage />
        </MainLayout>
      </Route>
      <Route path="/products">
        <MainLayout>
          <ProductListingPage />
        </MainLayout>
      </Route>
      <Route path="/products/:slug">
        {(params) => (
          <MainLayout>
            <ProductDetailPage slug={params.slug} />
          </MainLayout>
        )}
      </Route>
      <Route path="/categories">
        <MainLayout>
          <ProductListingPage />
        </MainLayout>
      </Route>
      <Route path="/categories/:slug">
        {(params) => (
          <MainLayout>
            <CategoryPage slug={params.slug} />
          </MainLayout>
        )}
      </Route>
      <Route path="/brand/:brandSlug">
        {(params) => (
          <MainLayout>
            <BrandPage />
          </MainLayout>
        )}
      </Route>

      <Route path="/search">
        <MainLayout>
          <SearchPage />
        </MainLayout>
      </Route>
      <Route path="/wishlist">
        <MainLayout>
          <WishlistPage />
        </MainLayout>
      </Route>
      <Route path="/auth">
        <MainLayout>
          <FoxyAuthPage />
        </MainLayout>
      </Route>
      <Route path="/track-order">
        <MainLayout>
          <TrackOrderPage />
        </MainLayout>
      </Route>
      <ProtectedRoute
        path="/checkout"
        component={() => (
          <MainLayout>
            <CheckoutPage />
          </MainLayout>
        )}
      />
      <Route path="/checkout-test">
        <MainLayout>
          <CheckoutTestPage />
        </MainLayout>
      </Route>
      <ProtectedRoute
        path="/account"
        component={() => (
          <MainLayout>
            <AccountPage />
          </MainLayout>
        )}
      />
      <ProtectedRoute
        path="/dashboard"
        component={() => (
          <MainLayout>
            <DashboardPage />
          </MainLayout>
        )}
      />
      <Route path="/dashboard/:section">
        {(params) => (
          <ProtectedRoute
            path={`/dashboard/${params.section}`}
            component={() => (
              <MainLayout>
                <DashboardPage section={params.section} />
              </MainLayout>
            )}
          />
        )}
      </Route>
      <Route path="/payment/result/:status">
        {(params) => (
          <PaymentResultPage
            status={params.status as "success" | "fail" | "cancel" | "error"}
          />
        )}
      </Route>

      <ProtectedRoute path="/admin" component={() => <AdminPage />} />
      <Route>
        <MainLayout>
          <NotFound />
        </MainLayout>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <CartProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </CartProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;

// Shared brand data for consistent usage across navigation and forms

export interface Brand {
  name: string;
  slug: string;
}

export interface CategoryWithBrands {
  id: number;
  name: string;
  slug: string;
  brands: Brand[];
}

export const categoryBrands: CategoryWithBrands[] = [
  {
    id: 1,
    name: 'Air Conditioner',
    slug: 'air-conditioners',
    brands: [
      { name: 'Haier', slug: 'haier' },
      { name: 'Viomi', slug: 'viomi' },
      { name: 'Hisense', slug: 'hisense' },
      { name: 'Danaaz', slug: 'danaaz' },
      { name: 'Walton', slug: 'walton' },
      { name: 'Samsung', slug: 'samsung' },
      { name: 'Gree', slug: 'gree' },
      { name: 'Sharp', slug: 'sharp' },
      { name: 'Midea', slug: 'midea' },
      { name: 'Hyundai', slug: 'hyundai' },
      { name: 'General', slug: 'general' },
      { name: 'Daikin', slug: 'daikin' },
      { name: 'Minister', slug: 'minister' },
      { name: 'Edison', slug: 'edison' }
    ]
  },
  {
    id: 2,
    name: 'Television',
    slug: 'televisions',
    brands: [
      { name: 'Samsung', slug: 'samsung' },
      { name: 'LG', slug: 'lg' },
      { name: 'Sony', slug: 'sony' },
      { name: 'Haier', slug: 'haier' },
      { name: 'Walton', slug: 'walton' },
      { name: 'TCL', slug: 'tcl' },
      { name: 'Hisense', slug: 'hisense' },
      { name: 'Sharp', slug: 'sharp' }
    ]
  },
  {
    id: 3,
    name: 'Electronics & Appliances',
    slug: 'electronics-appliances',
    brands: [
      { name: 'Samsung', slug: 'samsung' },
      { name: 'LG', slug: 'lg' },
      { name: 'Walton', slug: 'walton' },
      { name: 'Minister', slug: 'minister' },
      { name: 'Vision', slug: 'vision' },
      { name: 'Hitachi', slug: 'hitachi' },
      { name: 'Panasonic', slug: 'panasonic' },
      { name: 'Whirlpool', slug: 'whirlpool' }
    ]
  },
  {
    id: 4,
    name: 'Smartphones',
    slug: 'smartphones',
    brands: [
      { name: 'Samsung', slug: 'samsung' },
      { name: 'iPhone', slug: 'iphone' },
      { name: 'Xiaomi', slug: 'xiaomi' },
      { name: 'Oppo', slug: 'oppo' },
      { name: 'Vivo', slug: 'vivo' },
      { name: 'Realme', slug: 'realme' },
      { name: 'OnePlus', slug: 'oneplus' },
      { name: 'Huawei', slug: 'huawei' }
    ]
  },
  {
    id: 5,
    name: 'Mobile Accessories',
    slug: 'mobile-accessories',
    brands: [
      { name: 'Anker', slug: 'anker' },
      { name: 'Belkin', slug: 'belkin' },
      { name: 'Baseus', slug: 'baseus' },
      { name: 'Ugreen', slug: 'ugreen' },
      { name: 'Spigen', slug: 'spigen' },
      { name: 'OtterBox', slug: 'otterbox' }
    ]
  },
  {
    id: 6,
    name: 'Computers',
    slug: 'computers',
    brands: [
      { name: 'Dell', slug: 'dell' },
      { name: 'HP', slug: 'hp' },
      { name: 'Lenovo', slug: 'lenovo' },
      { name: 'Asus', slug: 'asus' },
      { name: 'Acer', slug: 'acer' },
      { name: 'MSI', slug: 'msi' },
      { name: 'Apple', slug: 'apple' }
    ]
  },
  {
    id: 7,
    name: 'Computer Accessories',
    slug: 'computer-accessories',
    brands: [
      { name: 'Logitech', slug: 'logitech' },
      { name: 'Razer', slug: 'razer' },
      { name: 'Corsair', slug: 'corsair' },
      { name: 'SteelSeries', slug: 'steelseries' },
      { name: 'HyperX', slug: 'hyperx' }
    ]
  },
  {
    id: 8,
    name: 'Lifestyle',
    slug: 'lifestyle',
    brands: [
      { name: 'MyONE', slug: 'myone' },
      { name: 'Chigo', slug: 'chigo' },
      { name: 'Philips', slug: 'philips' },
      { name: 'Xiaomi', slug: 'xiaomi' },
      { name: 'Huawei', slug: 'huawei' }
    ]
  },
  {
    id: 32,
    name: 'Refrigerator & Freezer',
    slug: 'refrigerator-freezer',
    brands: [
      { name: 'Walton', slug: 'walton' },
      { name: 'Samsung', slug: 'samsung' },
      { name: 'LG', slug: 'lg' },
      { name: 'Vision', slug: 'vision' },
      { name: 'Whirlpool', slug: 'whirlpool' },
      { name: 'Hitachi', slug: 'hitachi' },
      { name: 'Sharp', slug: 'sharp' },
      { name: 'Minister', slug: 'minister' }
    ]
  }
];

// Helper function to get brands for a specific category ID
export function getBrandsForCategory(categoryId: number): Brand[] {
  const category = categoryBrands.find(cat => cat.id === categoryId);
  return category ? category.brands : [];
}

// Helper function to get all unique brands across all categories
export function getAllBrands(): Brand[] {
  const allBrands = categoryBrands.flatMap(category => category.brands);
  const uniqueBrands = allBrands.filter((brand, index, self) => 
    index === self.findIndex(b => b.slug === brand.slug)
  );
  return uniqueBrands.sort((a, b) => a.name.localeCompare(b.name));
}

// Helper function to find brand by slug
export function getBrandBySlug(slug: string): Brand | undefined {
  return getAllBrands().find(brand => brand.slug === slug);
}
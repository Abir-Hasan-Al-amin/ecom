import { storage } from './storage';

// Comprehensive image population for all products
async function populateAllProductImages() {
  console.log('Starting to populate all product images...');
  
  const products = await storage.getAllProducts();
  
  const imageData = [
    // Samsung Products
    {
      productId: 20, // Samsung 7kg Front Load Washing Machine
      images: [
        {
          imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung 7kg Front Load Washing Machine - Front View",
          sortOrder: 0,
          isPrimary: true
        },
        {
          imageUrl: "https://images.unsplash.com/photo-1582735689369-4fe89db7114c?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung Washing Machine - Side Profile",
          sortOrder: 1,
          isPrimary: false
        }
      ]
    },
    {
      productId: 18, // Samsung 253L Double Door Refrigerator
      images: [
        {
          imageUrl: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung 253L Double Door Refrigerator - Front View",
          sortOrder: 0,
          isPrimary: true
        },
        {
          imageUrl: "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung Refrigerator - Interior View",
          sortOrder: 1,
          isPrimary: false
        }
      ]
    },
    {
      productId: 16, // Samsung 43" 4K UHD Smart TV
      images: [
        {
          imageUrl: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung 43 4K UHD Smart TV - Front Display",
          sortOrder: 0,
          isPrimary: true
        },
        {
          imageUrl: "https://images.unsplash.com/photo-1461151304267-38535e780c79?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung Smart TV - Side Profile",
          sortOrder: 1,
          isPrimary: false
        }
      ]
    },
    {
      productId: 7, // Samsung AR12TYHYCWK/MID 1 Ton Inverter AC
      images: [
        {
          imageUrl: "https://images.unsplash.com/photo-1631545806068-0e837f935e96?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung 1 Ton Inverter AC - Wall Unit",
          sortOrder: 0,
          isPrimary: true
        },
        {
          imageUrl: "https://images.unsplash.com/photo-1582731060373-b7d295bb83ee?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "Samsung AC - Remote Control View",
          sortOrder: 1,
          isPrimary: false
        }
      ]
    },
    // LG Products
    {
      productId: 21, // LG 20L Solo Microwave Oven
      images: [
        {
          imageUrl: "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "LG 20L Solo Microwave Oven - Front View",
          sortOrder: 0,
          isPrimary: true
        },
        {
          imageUrl: "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "LG Microwave - Interior View",
          sortOrder: 1,
          isPrimary: false
        }
      ]
    },
    {
      productId: 19, // LG 190L Single Door Refrigerator
      images: [
        {
          imageUrl: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "LG 190L Single Door Refrigerator - Front View",
          sortOrder: 0,
          isPrimary: true
        },
        {
          imageUrl: "https://images.unsplash.com/photo-1586253634026-8cb574d11a99?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "LG Refrigerator - Energy Efficient Model",
          sortOrder: 1,
          isPrimary: false
        }
      ]
    },
    {
      productId: 17, // LG 32" HD Ready Smart TV
      images: [
        {
          imageUrl: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "LG 32 HD Ready Smart TV - Display",
          sortOrder: 0,
          isPrimary: true
        },
        {
          imageUrl: "https://images.unsplash.com/photo-1552975084-6e027cd345c2?w=800&h=600&fit=crop&auto=format&q=80",
          altText: "LG Smart TV - Remote and Interface",
          sortOrder: 1,
          isPrimary: false
        }
      ]
    }
  ];

  // Add images for each product
  for (const productData of imageData) {
    console.log(`Adding images for product ID: ${productData.productId}`);
    
    for (const imageInfo of productData.images) {
      try {
        await storage.createProductImage({
          productId: productData.productId,
          ...imageInfo
        });
        console.log(`✓ Added image: ${imageInfo.altText}`);
      } catch (error) {
        console.error(`✗ Failed to add image for product ${productData.productId}:`, error);
      }
    }
  }

  console.log('Completed populating all product images!');
}

// Run the population
populateAllProductImages().catch(console.error);
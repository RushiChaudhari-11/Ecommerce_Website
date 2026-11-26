import { womenProducts } from './womenData';
import { bestSellers } from './homeData';
import { menProducts } from './menData';
import { preciousProducts } from './preciousData';

// Enrich products with full PDP details (gallery, variants, specifications, description)
export const getProductById = (id) => {
  const numId = parseInt(id, 10);
  const found =
    preciousProducts.find((p) => p.id === numId) ||
    menProducts.find((p) => p.id === numId) ||
    womenProducts.find((p) => p.id === numId) ||
    bestSellers.find((p) => p.id === numId) ||
    preciousProducts[0];

  const isPrecious = numId >= 200 || preciousProducts.some((p) => p.id === numId);
  const isMen = !isPrecious && (numId >= 100 || menProducts.some((p) => p.id === numId));

  // Generate gallery images based on product type
  const gallery = isPrecious
    ? [
        found.image,
        process.env.PUBLIC_URL + '/images/categories/lab-grown-diamonds.png',
        process.env.PUBLIC_URL + '/images/categories/silver-jewellery.png',
        process.env.PUBLIC_URL + '/images/banners/banner-lab-grown.jpg',
      ]
    : isMen
    ? [
        found.image,
        process.env.PUBLIC_URL + '/images/men/mens-cuban-chain.jpg',
        process.env.PUBLIC_URL + '/images/men/mens-om-kada.jpg',
        process.env.PUBLIC_URL + '/images/men/mens-signet-ring.jpg',
      ]
    : [
        found.image,
        process.env.PUBLIC_URL + '/images/categories/earrings.png',
        process.env.PUBLIC_URL + '/images/categories/rings.png',
        process.env.PUBLIC_URL + '/images/banners/banner-dastaan-adaa.jpg',
      ];

  // Specific variants based on category
  let variants = [];
  let variantType = 'Finish';

  if (isPrecious) {
    if (found.category.includes('Rings')) {
      variantType = 'Ring Size';
      variants = [
        { id: 'v1', name: 'Size 12 (16.5 mm)', inStock: true },
        { id: 'v2', name: 'Size 14 (17.2 mm)', inStock: true },
        { id: 'v3', name: 'Size 16 (17.9 mm)', inStock: true },
        { id: 'v4', name: 'Size 18 (18.5 mm)', inStock: true },
      ];
    } else {
      variantType = 'Precious Metal Finish';
      variants = [
        { id: 'v1', name: '925 Hallmarked Rhodium Silver', inStock: true, colorCode: '#e0e0e0' },
        { id: 'v2', name: '18K Yellow Gold Vermeil', inStock: true, colorCode: '#d4af37' },
        { id: 'v3', name: '18K Rose Gold Vermeil', inStock: true, colorCode: '#e8a598' },
      ];
    }
  } else if (found.category === 'Rings') {
    variantType = 'Ring Size';
    variants = [
      { id: 'v1', name: 'Size 14 (17.2 mm)', inStock: true },
      { id: 'v2', name: 'Size 16 (17.9 mm)', inStock: true },
      { id: 'v3', name: 'Size 18 (18.5 mm)', inStock: true },
      { id: 'v4', name: 'Adjustable / Free Size', inStock: true },
    ];
  } else if (found.category === 'Bangles & Bracelet' || found.category === 'Bracelets & Kadas') {
    variantType = 'Bangle / Kada Size';
    variants = [
      { id: 'v1', name: 'Size 2.4 (Small)', inStock: true },
      { id: 'v2', name: 'Size 2.6 (Medium)', inStock: true },
      { id: 'v3', name: 'Size 2.8 (Large)', inStock: true },
      { id: 'v4', name: 'Openable / Flexible', inStock: true },
    ];
  } else if (found.category === 'Watches') {
    variantType = 'Strap & Dial Finish';
    variants = [
      { id: 'v1', name: 'Rose Gold Mesh Bracelet', inStock: true, colorCode: '#e8a598' },
      { id: 'v2', name: 'Champagne Gold Link Bracelet', inStock: true, colorCode: '#d4af37' },
      { id: 'v3', name: 'Pastel Blue Genuine Leather', inStock: true, colorCode: '#63b3ed' },
    ];
  } else if (found.category === 'Bags') {
    variantType = 'Color / Finish';
    variants = [
      { id: 'v1', name: 'Royal Emerald Green & Gold', inStock: true, colorCode: '#276749' },
      { id: 'v2', name: 'Crimson Bridal Red & Zari', inStock: true, colorCode: '#9b2c2c' },
      { id: 'v3', name: 'Antique Beige & Pearl', inStock: true, colorCode: '#d69e2e' },
    ];
  } else if (found.category === 'Nose Pin') {
    variantType = 'Fitting Type';
    variants = [
      { id: 'v1', name: 'Clip-On (Non-Pierced Press)', inStock: true },
      { id: 'v2', name: 'Pierced Post with Rubber Back', inStock: true },
    ];
  } else if (found.category === 'Hair Accessory') {
    variantType = 'Finish & Plating';
    variants = [
      { id: 'v1', name: '22K Gold Plated Kundan & Pearl', inStock: true, colorCode: '#d4af37' },
      { id: 'v2', name: 'Antique Matte Gold Filigree', inStock: true, colorCode: '#b7791f' },
    ];
  } else if (found.category === 'Chains & Necklaces' || found.category === 'Jewellery Sets') {
    variantType = 'Plating & Polish';
    variants = [
      { id: 'v1', name: 'Jaipur 22K Gold Polish', inStock: true, colorCode: '#d4af37' },
      { id: 'v2', name: 'Antique Matte Finish', inStock: true, colorCode: '#b7791f' },
      { id: 'v3', name: 'Oxidised Silver German Polish', inStock: true, colorCode: '#718096' },
    ];
  } else {
    variantType = 'Plating & Finish';
    variants = [
      { id: 'v1', name: '18K High Polish Gold', inStock: true, colorCode: '#d4af37' },
      { id: 'v2', name: 'Brushed Matte Titanium / Silver', inStock: true, colorCode: '#95a5a6' },
      { id: 'v3', name: 'Black Rhodium Finish', inStock: true, colorCode: '#2c3e50' },
    ];
  }

  return {
    ...found,
    sku: `VOY-${found.category ? found.category.substring(0, 3).toUpperCase() : 'JW'}-${1000 + found.id}`,
    inStock: true,
    gallery,
    variantType,
    variants,
    description: isPrecious
      ? `Experience fine jewellery luxury with ${found.name} from Voylla Precious. Set with certified VVS/VS lab-grown diamonds exhibiting brilliant sparkle and fire, nestled in guaranteed 925 hallmarked pure sterling silver. Treated with micron rhodium anti-tarnish plating to ensure a lifetime of lustre.`
      : isMen
      ? `Command presence with the ${found.name} from The Men's Edit by Voylla. Specially crafted for the modern man using rust-proof brass and high-durability electroplating. Whether paired with ethnic kurta pajamas, festive sherwanis, or everyday casual tees, it delivers unmistakable masculine charm and timeless edge.`
      : `Indulge in royal Jaipur craftsmanship with the ${found.name}. Painstakingly handcrafted by master karigars using skin-friendly brass and premium long-lasting plating. Each motif reflects ancient Indian temple aesthetics and delicate floral filigree, making it the perfect statement accessory for festive celebrations, wedding soirees, or daily elegance.`,
    specifications: [
      {
        label: 'Collection',
        value: isPrecious ? 'Voylla Precious — Lab Grown Diamonds' : isMen ? "DARE — The Men's Edit" : 'Dastaan — Adaa Heritage Edit',
      },
      {
        label: 'Base Metal',
        value: isPrecious ? '925 Hallmarked Pure Sterling Silver' : 'High Grade Rust-Proof Brass & Steel',
      },
      {
        label: 'Plating',
        value: found.finish || found.material || 'Anti-Tarnish Rhodium Finish',
      },
      {
        label: 'Stones',
        value: isPrecious
          ? 'Certified Brilliant Cut Lab Grown Diamonds (VVS/VS Clarity • EF Color)'
          : isMen
          ? 'Natural Rudraksha / Black Zirconia'
          : 'Faceted American Diamond (CZ)',
      },
      {
        label: 'Certification',
        value: isPrecious ? 'Voylla Precious Certificate of Authenticity Included' : 'Quality Assurance Tested',
      },
      { label: 'Closure Type', value: 'High Precision Push Back / Secure Spring Clasp' },
      { label: 'Occasion', value: 'Fine Everyday Luxury & Milestone Celebrations' },
      { label: 'Country of Origin', value: 'Handcrafted in Jaipur, India' },
    ],
    careInstructions: [
      'Store in the velvet Voylla Precious presentation box provided.',
      'Wipe with the complimentary silver polishing cloth to maintain brilliance.',
      'Safe for sensitive skin (100% nickel-free and hypoallergenic).',
      'Avoid contact with chlorine, perfumes, and heavy chemicals.',
    ],
  };
};

export const getRelatedProducts = (currentId) => {
  const numId = parseInt(currentId, 10);
  const isPrecious = numId >= 200 || preciousProducts.some((p) => p.id === numId);
  const isMen = !isPrecious && (numId >= 100 || menProducts.some((p) => p.id === numId));
  const source = isPrecious ? preciousProducts : isMen ? menProducts : womenProducts;
  return source.filter((p) => p.id !== numId).slice(0, 8);
};

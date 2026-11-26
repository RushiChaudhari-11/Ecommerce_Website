export const megaMenuData = {
  WOMEN: {
    columns: [
      {
        title: 'SHOP BY CATEGORY',
        items: [
          { label: 'Earrings', targetRoute: 'women', category: 'Earrings' },
          { label: 'Necklace Sets', targetRoute: 'women', category: 'Jewellery Sets' },
          { label: 'Necklace', targetRoute: 'women', category: 'Pendants' },
          { label: 'Ring', targetRoute: 'women', category: 'Rings' },
          { label: 'Nose Ring', targetRoute: 'women', category: 'Nose Pin' },
          { label: 'Mangalsutra', targetRoute: 'women', category: 'Mangalsutra' },
          { label: 'Hair Accessories', targetRoute: 'women', category: 'Hair Accessory' },
          { label: 'Bangles & Bracelet', targetRoute: 'women', category: 'Bangles & Bracelet' },
          { label: 'Maang Tikka', targetRoute: 'women', category: 'Hair Accessory', search: 'maang' },
          { label: 'Anklet', targetRoute: 'women', category: 'Silver Jewellery', search: 'anklet' },
          { label: 'Watches', targetRoute: 'women', category: 'Watches' },
          { label: 'Bags', targetRoute: 'women', category: 'Bags' },
          { label: 'Others', targetRoute: 'women', category: 'All' },
        ],
      },
      {
        title: 'SHOP BY STYLE',
        items: [
          { label: 'Gold Radiance', targetRoute: 'women', material: 'Gold Plated' },
          { label: 'Oxidised Jewels', targetRoute: 'women', material: 'Oxidised Silver' },
          { label: 'Temple Jewellery', targetRoute: 'women', search: 'temple' },
          { label: 'Silver', targetRoute: 'women', material: '925 Sterling Silver' },
          { label: 'Pearl / Beaded', targetRoute: 'women', search: 'pearl' },
          { label: 'Kundan', targetRoute: 'women', material: 'Kundan Jadau' },
          { label: 'American Diamond', targetRoute: 'women', material: 'Lab Grown Diamond' },
          { label: 'Contemporary', targetRoute: 'women', search: 'contemporary' },
        ],
      },
      {
        title: 'SHOP BY PRICE',
        items: [
          { label: 'Under 999', targetRoute: 'women', priceRange: 'Under ₹999' },
          { label: '999-1499', targetRoute: 'women', priceRange: '₹999 - ₹1,499' },
          { label: '1499-1999', targetRoute: 'women', priceRange: '₹1,500 - ₹1,999' },
          { label: '2000 & above', targetRoute: 'women', priceRange: '₹2,000 & Above' },
        ],
      },
      {
        title: 'NEW ARRIVALS',
        items: [
          { label: 'Dastaan Meher Edit', targetRoute: 'women', search: 'Meher' },
          { label: 'Dastaan Adaa Edit', targetRoute: 'women', search: 'Adaa' },
          { label: 'Dastaan Noor Edit', targetRoute: 'women', search: 'Noor' },
          { label: 'Royal Bridal 2026', targetRoute: 'women', occasion: 'Wedding' },
          { label: 'Festive Meenakari', targetRoute: 'women', search: 'Meenakari' },
        ],
      },
    ],
  },
  MEN: {
    columns: [
      {
        title: 'NEW LAUNCH',
        items: [
          { label: 'Kings of Rajasthan', targetRoute: 'men', search: 'rajasthan' },
          { label: 'Eclipse', targetRoute: 'men', search: 'eclipse' },
        ],
      },
      {
        title: 'SHOP BY CATEGORY',
        items: [
          { label: 'Rings', targetRoute: 'men', category: 'Rings' },
          { label: 'Pendants', targetRoute: 'men', category: 'Pendants & Spiritual' },
          { label: 'Bracelet', targetRoute: 'men', category: 'Bracelets & Kadas' },
          { label: 'Cufflinks', targetRoute: 'men', category: 'Cufflinks & Brooches' },
        ],
      },
      {
        title: 'BESTSELLERS',
        items: [
          { label: 'Veer Royal Rajputana Kada', targetRoute: 'men', search: 'kada' },
          { label: 'Cuban Link 18k Chain', targetRoute: 'men', search: 'cuban' },
          { label: 'Shiva Trishul Rudraksha Pendant', targetRoute: 'men', search: 'trishul' },
          { label: 'Maharana Signet Ring', targetRoute: 'men', search: 'signet' },
        ],
      },
    ],
  },
  'VOYLLA PRECIOUS': {
    columns: [
      {
        title: 'LAB GROWN DIAMONDS',
        items: [
          { label: 'Pendant', targetRoute: 'precious', category: 'Pendants & Necklaces' },
          { label: 'Earrings', targetRoute: 'precious', category: 'Diamond Earrings' },
          { label: 'Necklace', targetRoute: 'precious', category: 'Pendants & Necklaces' },
        ],
      },
      {
        title: 'STERLING SILVER',
        items: [
          { label: 'Couple Rings', targetRoute: 'precious', category: 'Solitaire Rings' },
          { label: 'Earrings', targetRoute: 'precious', category: 'Diamond Earrings' },
          { label: 'Ring', targetRoute: 'precious', category: 'Solitaire Rings' },
          { label: 'Pendant Sets', targetRoute: 'precious', category: 'Pendants & Necklaces' },
          { label: 'Pendants', targetRoute: 'precious', category: 'Pendants & Necklaces' },
          { label: 'Initials', targetRoute: 'precious', category: 'Pendants & Necklaces' },
          { label: 'Silver Coins', targetRoute: 'precious', category: 'All' },
        ],
      },
      {
        title: 'NEW ARRIVALS',
        items: [
          { label: "Valentine's Day", targetRoute: 'precious', search: 'solitaire' },
          { label: 'Vines', targetRoute: 'precious', search: 'halo' },
          { label: 'Cave Chronicles', targetRoute: 'precious', search: 'crown' },
        ],
      },
      {
        title: 'BEST SELLERS',
        items: [
          { label: "Valentine's Collection", targetRoute: 'precious', search: 'solitaire' },
          { label: 'Bloom', targetRoute: 'precious', search: 'flower' },
        ],
      },
      {
        title: 'COLLECTIONS',
        items: [
          { label: "Valentine's Day", targetRoute: 'precious', search: 'solitaire' },
          { label: 'Vines', targetRoute: 'precious', search: 'halo' },
          { label: 'Tropical Wildlife', targetRoute: 'precious', search: 'brilliance' },
          { label: 'Bloom', targetRoute: 'precious', search: 'bloom' },
        ],
      },
    ],
  },
};

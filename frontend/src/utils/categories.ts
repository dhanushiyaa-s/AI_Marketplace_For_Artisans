export interface BroadCategory {
  slug: string;
  name: string;
  description: string;
}

export const BROAD_CATEGORIES: BroadCategory[] = [
  { slug: 'toys-games', name: 'Toys & Games', description: 'Handcrafted traditional wooden toys, puzzles, and play artifacts' },
  { slug: 'paintings-art', name: 'Paintings & Art', description: 'Folk, tribal, and miniature heritage painting styles' },
  { slug: 'jewellery-accessories', name: 'Jewellery & Accessories', description: 'Traditional silver, filigree, bead, and brass ornaments' },
  { slug: 'home-decor', name: 'Home Decor', description: 'Heritage wall hangings, metal craft, bells, and decorative objects' },
  { slug: 'pottery-ceramics', name: 'Pottery & Ceramics', description: 'Terracotta, clay artifacts, and glazed heritage pottery' },
  { slug: 'textiles-embroidery', name: 'Textiles & Embroidery', description: 'Handloom weaves, shawls, block prints, and needlework' },
  { slug: 'woodcraft', name: 'Woodcraft', description: 'Carved wood artifacts, lacquered pieces, and timber craft' },
  { slug: 'bags-accessories', name: 'Bags & Accessories', description: 'Handmade totes, pouches, leather, and jute carriers' },
  { slug: 'kitchen-dining', name: 'Kitchen & Dining', description: 'Brass vessels, clay cookware, and handcrafted cutlery' },
  { slug: 'sculptures-figurines', name: 'Sculptures & Figurines', description: 'Stone carvings, brass deities, and terracotta figurines' },
];

export const POPULAR_CRAFT_TRADITIONS = [
  'Channapatna',
  'Jaipur Blue Pottery',
  'Bidriware',
  'Madhubani',
  'Kashmir Pashmina',
  'Terracotta',
  'Dhokra Metal Cast',
  'Kalamkari',
  'Warli Folk Art',
  'Toda Embroidery',
  'Pattachitra',
  'Kutch Weaving',
];

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Gujarat',
  'Himachal Pradesh',
  'Jammu & Kashmir',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
];

export const COMMON_MATERIALS = [
  'Ivory Wood',
  'Natural Lacquer',
  'Organic Vegetable Dyes',
  'Terracotta Clay',
  'Handspun Silk',
  'Pure Cotton',
  'Brass',
  'Silver Inlay',
  'Bamboo',
  'Bell Metal',
  'Natural Leather',
  'Soapstone',
];

export const COMMON_TECHNIQUES = [
  'Hand-turned Lathe',
  'Hand-painted Fine Brush',
  'Lost-wax Casting (Dhokra)',
  'Wheel-thrown Pottery',
  'Handloom Weaving',
  'Silver Wire Inlay',
  'Wood Carving',
  'Needlework Embroidery',
  'Hand Block Printing',
];

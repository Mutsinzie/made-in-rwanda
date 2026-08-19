import { v4 as uuidv4 } from 'uuid';
import {
  User,
  Business,
  Category,
  Product,
  Order,
  Review,
  ActivityLog,
  AdminNotification,
  SiteSettings
} from '../src/types';

export class Database {
  users: User[] = [];
  businesses: Business[] = [];
  categories: Category[] = [];
  products: Product[] = [];
  orders: Order[] = [];
  reviews: Review[] = [];
  favorites: { id: string; userId: string; productId: string; createdAt: string }[] = [];
  activityLogs: ActivityLog[] = [];
  notifications: AdminNotification[] = [];
  settings: SiteSettings = {
    siteName: 'MADE IN RWANDA',
    tagline: 'Discover, explore, and purchase authentic Rwandan products and support local enterprise.',
    contactEmail: 'contact@madeinrwanda.rw',
    contactPhone: '+250 788 123 456',
    contactAddress: 'KG 7 Ave, Kigali Heights 4th Floor, Kigali, Rwanda',
    socials: {
      instagram: 'https://instagram.com/madeinrwanda_official',
      x: 'https://x.com/MadeInRwanda',
      facebook: 'https://facebook.com/MadeInRwandaHub',
      tiktok: 'https://tiktok.com/@madeinrwanda',
      linkedin: 'https://linkedin.com/company/made-in-rwanda'
    },
    enablePublicOrdering: true,
    requireProductApproval: false,
    requireBusinessVerification: true,
    highlightBannerText: '🇷🇼 Promoting Local Innovation, Craftsmanship & Economic Self-Reliance Across Rwanda',
    defaultCurrency: 'RWF'
  };

  constructor() {
    this.seed();
  }

  logActivity(userId: string, userName: string, userRole: string, action: string, description: string, entityType: ActivityLog['entityType'], entityId?: string) {
    const log: ActivityLog = {
      id: uuidv4(),
      userId,
      userName,
      userRole,
      action,
      description,
      entityType,
      entityId,
      timestamp: new Date().toISOString()
    };
    this.activityLogs.unshift(log);
    if (this.activityLogs.length > 200) this.activityLogs.pop();
    return log;
  }

  addNotification(title: string, message: string, type: AdminNotification['type'], link?: string) {
    const notif: AdminNotification = {
      id: uuidv4(),
      title,
      message,
      type,
      read: false,
      link,
      createdAt: new Date().toISOString()
    };
    this.notifications.unshift(notif);
    return notif;
  }

  seed() {
    // 1. Initial Users
    this.users = [
      {
        id: 'usr_super_admin',
        name: 'Jean-Paul Habimana',
        email: 'admin@madeinrwanda.rw',
        phone: '+250 788 000 111',
        role: 'super_admin',
        location: 'Kigali (Gasabo)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
        status: 'active',
        createdAt: '2025-01-10T08:00:00Z'
      },
      {
        id: 'usr_admin_2',
        name: 'Claire Uwera',
        email: 'claire.u@madeinrwanda.rw',
        phone: '+250 788 222 333',
        role: 'admin',
        location: 'Kigali (Kicukiro)',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
        status: 'active',
        createdAt: '2025-01-15T09:30:00Z'
      },
      {
        id: 'usr_biz_moshions',
        name: 'Moses Turahirwa',
        email: 'moses@moshions.rw',
        phone: '+250 788 333 444',
        role: 'business_owner',
        location: 'Kigali (Nyarutarama)',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
        businessId: 'biz_moshions',
        status: 'active',
        createdAt: '2025-02-01T10:00:00Z'
      },
      {
        id: 'usr_biz_question',
        name: 'Angelique Karekezi',
        email: 'angelique@questioncoffee.rw',
        phone: '+250 788 444 555',
        role: 'business_owner',
        location: 'Kigali (Gishushu)',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
        businessId: 'biz_question_coffee',
        status: 'active',
        createdAt: '2025-02-05T11:00:00Z'
      },
      {
        id: 'usr_customer_1',
        name: 'Eric Mutsinzi',
        email: 'eric.customer@gmail.com',
        phone: '+250 788 555 777',
        role: 'customer',
        location: 'Kigali (Kimihurura)',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
        status: 'active',
        createdAt: '2025-02-12T14:20:00Z'
      }
    ];

    // 2. Categories
    this.categories = [
      {
        id: 'cat_fashion',
        name: 'Fashion & Clothing',
        slug: 'fashion-clothing',
        iconName: 'Shirt',
        description: 'Authentic bespoke apparel, modern streetwear, traditional Umushanana, leather shoes, and designer accessories crafted in Rwanda.',
        image: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
        featured: true,
        itemCount: 42
      },
      {
        id: 'cat_food',
        name: 'Food & Beverages',
        slug: 'food-beverages',
        iconName: 'Coffee',
        description: 'World-renowned high altitude Arabica coffee, single estate black tea, pure honey, Akabanga hot oil, natural juices, and dairy.',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
        featured: true,
        itemCount: 56
      },
      {
        id: 'cat_cars',
        name: 'Cars & Vehicles',
        slug: 'cars-vehicles',
        iconName: 'Car',
        description: 'Locally assembled vehicles, groundbreaking electric motorcycles, smart mobility e-bikes, and certified automotive spares.',
        image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
        featured: true,
        itemCount: 18
      },
      {
        id: 'cat_electronics',
        name: 'Electronics & Technology',
        slug: 'electronics-technology',
        iconName: 'Smartphone',
        description: 'Smartphones manufactured in Kigali, student laptops, smart energy meters, IoT agricultural devices, and premium audio peripherals.',
        image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
        featured: true,
        itemCount: 24
      },
      {
        id: 'cat_beauty',
        name: 'Beauty & Cosmetics',
        slug: 'beauty-cosmetics',
        iconName: 'Sparkles',
        description: 'Organic botanical skincare, geranium & moringa essential oils, natural soaps, shea butters, and hair wellness products.',
        image: 'https://images.unsplash.com/photo-1608248597359-0097151508db?auto=format&fit=crop&w=800&q=80',
        featured: true,
        itemCount: 31
      },
      {
        id: 'cat_furniture',
        name: 'Furniture & Home Decor',
        slug: 'furniture-home',
        iconName: 'Armchair',
        description: 'Handcrafted solid hardwood furniture, bamboo lounge sets, modern minimalist office desks, and sustainable home decor.',
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
        featured: true,
        itemCount: 27
      },
      {
        id: 'cat_art',
        name: 'Art & Handcrafts',
        slug: 'art-handcrafts',
        iconName: 'Palette',
        description: 'Legendary Agaseke peace baskets, traditional Imigongo geometric paintings, handmade pottery, and contemporary Rwandan gallery art.',
        image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80',
        featured: true,
        itemCount: 49
      },
      {
        id: 'cat_agri',
        name: 'Agriculture & Produce',
        slug: 'agriculture-produce',
        iconName: 'Wheat',
        description: 'Certified organic macadamia nuts, dried tropical fruits, fresh chili harvests, volcanic honey, and premium seed potatoes.',
        image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?auto=format&fit=crop&w=800&q=80',
        featured: false,
        itemCount: 35
      },
      {
        id: 'cat_construction',
        name: 'Construction & Materials',
        slug: 'construction-materials',
        iconName: 'Hammer',
        description: 'Locally baked terracotta eco-bricks, premium Cimerwa cement, durable tiles, and steel roofing systems engineered for East Africa.',
        image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=80',
        featured: false,
        itemCount: 19
      }
    ];

    // 3. Businesses
    this.businesses = [
      {
        id: 'biz_moshions',
        name: 'Moshions Rwanda',
        slug: 'moshions-rwanda',
        tagline: 'Contemporary luxury fashion rooted in African heritage & Rwandan traditions',
        logo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
        description: 'Founded by Moses Turahirwa, Moshions has established itself as Rwanda\'s vanguard luxury fashion house, blending traditional geometric heritage with modern haute couture tailoring.',
        category: 'Fashion & Clothing',
        location: 'Kigali',
        district: 'Gasabo',
        address: 'KN 14 Ave, House 12, Nyarutarama, Kigali',
        phone: '+250 788 388 900',
        email: 'sales@moshions.rw',
        website: 'https://moshions.rw',
        whatsapp: '+250788388900',
        openingHours: 'Mon - Sat: 08:30 AM - 07:00 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.9,
        reviewsCount: 128,
        ownerId: 'usr_biz_moshions',
        foundedYear: 2015,
        employeesCount: '25-50',
        createdAt: '2025-01-01T00:00:00Z'
      },
      {
        id: 'biz_question_coffee',
        name: 'Question Coffee Rwanda',
        slug: 'question-coffee',
        tagline: 'Farmer-owned specialty coffee empowering over 30,000 Rwandan women growers',
        logo: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80',
        description: 'Question Coffee roasts 100% specialty Rwandan Bourbon Arabica directly sourced from smallholder cooperatives across Huye, Gakenke, and Rutsiro.',
        category: 'Food & Beverages',
        location: 'Kigali',
        district: 'Gasabo',
        address: 'KG 8 Ave, Gishushu, Kigali',
        phone: '+250 781 456 789',
        email: 'info@questioncoffee.rw',
        website: 'https://questioncoffee.com',
        whatsapp: '+250781456789',
        openingHours: 'Mon - Sun: 07:00 AM - 08:00 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.8,
        reviewsCount: 215,
        ownerId: 'usr_biz_question',
        foundedYear: 2013,
        employeesCount: '50-100',
        createdAt: '2025-01-02T00:00:00Z'
      },
      {
        id: 'biz_ampersand',
        name: 'Ampersand Electric Mobility',
        slug: 'ampersand-e-mobility',
        tagline: 'Pioneering zero-emission commercial electric motorcycles assembled in Kigali',
        logo: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=1200&q=80',
        description: 'Ampersand produces Africa\'s highest-mileage electric motorcycles with proprietary battery swap networks, saving moto-taxi drivers over 35% in daily fuel costs.',
        category: 'Cars & Vehicles',
        location: 'Kigali',
        district: 'Kicukiro',
        address: 'Kigali Special Economic Zone, Masoro, Kigali',
        phone: '+250 789 999 100',
        email: 'contact@ampersand.solar',
        website: 'https://ampersand.solar',
        whatsapp: '+250789999100',
        openingHours: 'Mon - Fri: 08:00 AM - 05:30 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.9,
        reviewsCount: 94,
        foundedYear: 2018,
        employeesCount: '100+',
        createdAt: '2025-01-05T00:00:00Z'
      },
      {
        id: 'biz_vw_rwanda',
        name: 'Volkswagen Mobility Solutions Rwanda',
        slug: 'volkswagen-rwanda',
        tagline: 'Assembling modern, high-precision European quality vehicles locally in Kigali',
        logo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
        description: 'Assembled at the state-of-the-art facility in Kigali Special Economic Zone, Volkswagen Rwanda provides top-tier passenger cars, SUVs, and commercial fleets tailored for African roads.',
        category: 'Cars & Vehicles',
        location: 'Kigali',
        district: 'Gasabo',
        address: 'Prime Economic Zone, Masoro, Kigali',
        phone: '+250 788 111 888',
        email: 'sales@vw.rw',
        website: 'https://volkswagen.rw',
        whatsapp: '+250788111888',
        openingHours: 'Mon - Sat: 08:00 AM - 06:00 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.9,
        reviewsCount: 86,
        foundedYear: 2018,
        employeesCount: '100+',
        createdAt: '2025-01-08T00:00:00Z'
      },
      {
        id: 'biz_uzuri_ky',
        name: 'Uzuri K&Y Footwear',
        slug: 'uzuri-ky',
        tagline: 'Eco-conscious handcrafted footwear designed & manufactured in Rwanda',
        logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=1200&q=80',
        description: 'Uzuri K&Y is an award-winning Rwandan footwear brand recycling vehicle tires and sustainable local textiles into stylish, ultra-durable sandals and shoes.',
        category: 'Fashion & Clothing',
        location: 'Kigali',
        district: 'Nyarugenge',
        address: 'Chic Building 2nd Floor, KN 2 Ave, Kigali',
        phone: '+250 788 777 666',
        email: 'hello@uzuriky.com',
        website: 'https://uzuriky.com',
        whatsapp: '+250788777666',
        openingHours: 'Mon - Sat: 09:00 AM - 08:00 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.7,
        reviewsCount: 162,
        foundedYear: 2013,
        employeesCount: '25-50',
        createdAt: '2025-01-12T00:00:00Z'
      },
      {
        id: 'biz_gahaya_links',
        name: 'Gahaya Links Artisans',
        slug: 'gahaya-links',
        tagline: 'Preserving Rwandan heritage through world-class Agaseke peace baskets & weaving',
        logo: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=1200&q=80',
        description: 'Founded by two visionary sisters, Gahaya Links collaborates with over 4,000 artisan weavers across rural Rwanda, crafting museum-grade Agaseke baskets exported globally.',
        category: 'Art & Handcrafts',
        location: 'Kigali',
        district: 'Kicukiro',
        address: 'KK 15 Rd, Niboye, Kicukiro, Kigali',
        phone: '+250 788 654 321',
        email: 'orders@gahayalinks.com',
        website: 'https://gahayalinks.com',
        whatsapp: '+250788654321',
        openingHours: 'Mon - Fri: 08:30 AM - 05:00 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 5.0,
        reviewsCount: 180,
        foundedYear: 2004,
        employeesCount: '50-100',
        createdAt: '2025-01-14T00:00:00Z'
      },
      {
        id: 'biz_akabanga',
        name: 'Enterprise Urwibutso (SINA Gerard)',
        slug: 'enterprise-urwibutso',
        tagline: 'The makers of Akabanga Chili Oil, Agashya Juice & Nyirangarama delights',
        logo: 'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1589135233689-d56d15b74b12?auto=format&fit=crop&w=1200&q=80',
        description: 'Originating from Nyirangarama in Rulindo district, Enterprise Urwibutso has brought Rwandan culinary genius to the global stage with Akabanga, natural passion fruit juices, and bakery goods.',
        category: 'Food & Beverages',
        location: 'Rulindo & Kigali',
        district: 'Rulindo',
        address: 'Kigali-Musanze Highway, Nyirangarama, Northern Province',
        phone: '+250 788 500 600',
        email: 'info@sinagerard.net',
        website: 'https://sinagerard.net',
        whatsapp: '+250788500600',
        openingHours: 'Mon - Sun: 06:00 AM - 10:00 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.9,
        reviewsCount: 310,
        foundedYear: 1983,
        employeesCount: '100+',
        createdAt: '2025-01-03T00:00:00Z'
      },
      {
        id: 'biz_ikirezi',
        name: 'Ikirezi Natural Products',
        slug: 'ikirezi-natural-products',
        tagline: 'Pure Rwandan essential oils & botanical wellness directly from local farmers',
        logo: 'https://images.unsplash.com/photo-1608248597359-0097151508db?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80',
        description: 'Ikirezi partners with smallholder farmer associations in Eastern Rwanda to distill certified organic geranium, lemongrass, and eucalyptus essential oils.',
        category: 'Beauty & Cosmetics',
        location: 'Kigali & Kirehe',
        district: 'Kirehe',
        address: 'KG 178 St, Kacyiru, Kigali',
        phone: '+250 788 412 908',
        email: 'contact@ikirezi.com',
        website: 'https://ikirezi.com',
        whatsapp: '+250788412908',
        openingHours: 'Mon - Fri: 08:30 AM - 05:00 PM',
        verified: true,
        featured: false,
        status: 'approved',
        rating: 4.8,
        reviewsCount: 75,
        foundedYear: 2005,
        employeesCount: '25-50',
        createdAt: '2025-01-18T00:00:00Z'
      },
      {
        id: 'biz_manumetal',
        name: 'Manumetal Rwanda',
        slug: 'manumetal-rwanda',
        tagline: 'Leading manufacturer of architectural timber & steel furniture in Rwanda',
        logo: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=80',
        description: 'For over five decades, Manumetal has been the gold standard for executive office furniture, modular kitchen fittings, and hospital & institutional furnishings crafted in Gikondo.',
        category: 'Furniture & Home Decor',
        location: 'Kigali',
        district: 'Kicukiro',
        address: 'Gikondo Industrial Park, Kigali',
        phone: '+250 788 303 030',
        email: 'sales@manumetal.rw',
        website: 'https://manumetal.rw',
        whatsapp: '+250788303030',
        openingHours: 'Mon - Fri: 08:00 AM - 05:30 PM',
        verified: true,
        featured: false,
        status: 'approved',
        rating: 4.7,
        reviewsCount: 68,
        foundedYear: 1968,
        employeesCount: '100+',
        createdAt: '2025-01-20T00:00:00Z'
      },
      {
        id: 'biz_inyange',
        name: 'Inyange Industries Ltd',
        slug: 'inyange-industries',
        tagline: 'Rwanda’s premier brand for pure milk, dairy delights, and natural fruit juices',
        logo: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=1200&q=80',
        description: 'Established in 1997, Inyange Industries is the crown jewel of Rwandan agro-processing, operating a state-of-the-art facility in Masaka, processing dairy collected from thousands of Rwandan cattle farmers.',
        category: 'Food & Beverages',
        location: 'Kigali',
        district: 'Kicukiro',
        address: 'Masaka Industrial Area, Kicukiro, Kigali',
        phone: '+250 788 300 200',
        email: 'info@inyangeindustries.com',
        website: 'https://inyangeindustries.com',
        whatsapp: '+250788300200',
        openingHours: 'Mon - Sat: 08:00 AM - 06:00 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.9,
        reviewsCount: 380,
        foundedYear: 1997,
        employeesCount: '100+',
        createdAt: '2025-01-02T00:00:00Z'
      },
      {
        id: 'biz_rwanda_tea',
        name: 'Rwanda Mountain Tea Ltd',
        slug: 'rwanda-mountain-tea',
        tagline: 'High-altitude organic specialty teas from the misty volcanic slopes of Rwanda',
        logo: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=1200&q=80',
        description: 'Rwanda Mountain Tea manages premier tea estates across Rubavu (Pfunda), Rulindo (Kitabi), and Gicumbi, producing some of the world\'s most acclaimed Orthodox and CTC teas.',
        category: 'Food & Beverages',
        location: 'Kigali & Rubavu',
        district: 'Nyarugenge',
        address: 'Grand Pension Plaza 6th Floor, KN 3 Rd, Kigali',
        phone: '+250 788 310 400',
        email: 'sales@rwandamountaintea.com',
        website: 'https://rwandamountaintea.com',
        whatsapp: '+250788310400',
        openingHours: 'Mon - Fri: 08:00 AM - 05:30 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.9,
        reviewsCount: 190,
        foundedYear: 2006,
        employeesCount: '100+',
        createdAt: '2025-01-04T00:00:00Z'
      },
      {
        id: 'biz_mara',
        name: 'Mara Phones Rwanda',
        slug: 'mara-phones-rwanda',
        tagline: 'High-performance smartphones assembled in Rwanda for Africa and the world',
        logo: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
        description: 'Africa’s pioneer high-tech smartphone assembly plant located in Kigali Special Economic Zone, manufacturing Android devices designed with African users and affordability in mind.',
        category: 'Electronics & Technology',
        location: 'Kigali',
        district: 'Gasabo',
        address: 'Kigali Special Economic Zone Phase 1, Masoro, Kigali',
        phone: '+250 788 900 800',
        email: 'info@maraphones.com',
        website: 'https://maraphones.com',
        whatsapp: '+250788900800',
        openingHours: 'Mon - Fri: 08:30 AM - 05:30 PM',
        verified: true,
        featured: true,
        status: 'approved',
        rating: 4.6,
        reviewsCount: 142,
        foundedYear: 2019,
        employeesCount: '100+',
        createdAt: '2025-01-09T00:00:00Z'
      },
      {
        id: 'biz_haute_baso',
        name: 'Haute Baso Design Studio',
        slug: 'haute-baso',
        tagline: 'Ethical Rwandan artisanal luxury lifestyle, apparel, and interior accents',
        logo: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
        coverImage: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
        description: 'An acclaimed ethical fashion and lifestyle brand collaborating with women artisans across Rwanda to produce hand-woven accessories, horn jewelry, and statement home décor.',
        category: 'Art & Handcrafts',
        location: 'Kigali',
        district: 'Gasabo',
        address: 'KG 9 Ave, Nyarutarama, Kigali',
        phone: '+250 788 880 770',
        email: 'contact@hautebaso.com',
        website: 'https://hautebaso.com',
        whatsapp: '+250788880770',
        openingHours: 'Mon - Sat: 09:00 AM - 07:00 PM',
        verified: true,
        featured: false,
        status: 'approved',
        rating: 4.9,
        reviewsCount: 96,
        foundedYear: 2014,
        employeesCount: '25-50',
        createdAt: '2025-01-16T00:00:00Z'
      }
    ];

    // 4. Products
    this.products = [
      {
        id: 'prod_moshions_shirt',
        name: 'Mizero Signature Embroidered Linen Shirt',
        slug: 'mizero-signature-embroidered-linen-shirt',
        businessId: 'biz_moshions',
        businessName: 'Moshions Rwanda',
        businessLogo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        categoryId: 'cat_fashion',
        categoryName: 'Fashion & Clothing',
        brand: 'Moshions',
        model: 'Mizero Spring II',
        price: 85000,
        originalPrice: 95000,
        currency: 'RWF',
        description: 'Crafted from pure organic breathable linen, the Mizero Shirt incorporates handcrafted Umushanana-inspired geometric embroidery along the collar and placket. Designed and produced with zero-waste principles in Kigali.',
        shortDescription: '100% organic linen with hand-embroidered traditional Rwandan motifs.',
        specifications: {
          material: '100% Organic African Linen',
          originDistrict: 'Kigali (Gasabo)',
          color: 'Sandstone Beige & Forest Green',
          warranty: 'Lifetime stitching guarantee',
          care: 'Dry clean or gentle hand wash'
        },
        location: 'Kigali',
        district: 'Gasabo',
        availability: 'in_stock',
        stockQuantity: 28,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 1420,
        likesCount: 340,
        ordersCount: 89,
        images: [
          'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_size',
            name: 'Size',
            type: 'size',
            options: ['S (38)', 'M (40)', 'L (42)', 'XL (44)', 'XXL (46)']
          },
          {
            id: 'var_color',
            name: 'Color Tone',
            type: 'color',
            options: ['Sandstone Beige', 'Obsidian Black', 'Akagera Forest Green']
          }
        ],
        status: 'approved',
        tags: ['Fashion', 'Luxury', 'Linen', 'Made in Kigali', 'Handmade'],
        createdAt: '2025-01-15T10:00:00Z',
        updatedAt: '2025-02-18T12:00:00Z'
      },
      {
        id: 'prod_question_coffee_bourbon',
        name: 'Question Coffee Gakenke Single Origin Bourbon Beans (500g)',
        slug: 'question-coffee-gakenke-single-origin-500g',
        businessId: 'biz_question_coffee',
        businessName: 'Question Coffee Rwanda',
        businessLogo: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=300&q=80',
        categoryId: 'cat_food',
        categoryName: 'Food & Beverages',
        brand: 'Question Coffee',
        model: 'Specialty Reserve AA',
        price: 16500,
        originalPrice: 18000,
        currency: 'RWF',
        description: 'Grown at 1,900 meters altitude along the volcanic slopes of Gakenke District. Notes of wild orange blossom, black tea, crisp red apple, and honeyed molasses. Washed process, medium-light artisanal roast in Kigali.',
        shortDescription: 'Specialty Grade 1 Bourbon Arabica beans with tasting notes of citrus & wild honey.',
        specifications: {
          weight: '500g / 1.1 lbs',
          originDistrict: 'Gakenke District (Northern Province)',
          altitude: '1,850m - 2,100m',
          variety: 'Red Bourbon Arabica',
          process: 'Fully Washed with spring water',
          roastProfile: 'Medium-Light City Roast',
          certifications: 'Fair Trade, Rainforest Alliance, Women-Grown'
        },
        location: 'Kigali & Gakenke',
        district: 'Gakenke',
        availability: 'in_stock',
        stockQuantity: 150,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 2840,
        likesCount: 610,
        ordersCount: 312,
        images: [
          'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_grind',
            name: 'Grind Type',
            type: 'material',
            options: ['Whole Beans', 'Coarse (French Press)', 'Medium (Filter / V60)', 'Fine (Espresso)']
          },
          {
            id: 'var_weight',
            name: 'Packaging Size',
            type: 'weight',
            options: ['250g Bag', '500g Bag', '1kg Roaster Pack']
          }
        ],
        status: 'approved',
        tags: ['Coffee', 'Arabica', 'Bourbon', 'Organic', 'Gakenke'],
        createdAt: '2025-01-10T08:00:00Z',
        updatedAt: '2025-02-17T15:00:00Z'
      },
      {
        id: 'prod_ampersand_moto',
        name: 'Ampersand Model 2 Electric Motorcycle',
        slug: 'ampersand-model-2-electric-motorcycle',
        businessId: 'biz_ampersand',
        businessName: 'Ampersand Electric Mobility',
        categoryId: 'cat_cars',
        categoryName: 'Cars & Vehicles',
        brand: 'Ampersand',
        model: 'Model 2 Gen-e',
        price: 1850000,
        originalPrice: 1950000,
        currency: 'RWF',
        description: 'Engineered specifically for Rwanda\'s hills and rigorous commercial use. Features a robust 4kW mid-drive electric powertrain with instant 180Nm torque, 100km real-world range per charge, and 2-minute battery swaps across 40+ stations in Kigali.',
        shortDescription: 'Zero-emission smart electric motorcycle with 100km range & 2-minute battery swap.',
        specifications: {
          year: 2025,
          fuelType: 'Electric',
          transmission: 'Automatic',
          condition: 'Locally Assembled',
          mileage: '0 km (Brand New)',
          batteryLife: 'Smart LiFePO4 with 2-minute hot swap',
          rangePerSwap: '95 - 115 km on hilly terrain',
          topSpeed: '85 km/h',
          warranty: '3 Years Powertrain & Swap Membership',
          originDistrict: 'Kigali (Kicukiro SEZ)'
        },
        location: 'Kigali',
        district: 'Kicukiro',
        availability: 'in_stock',
        stockQuantity: 12,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 3950,
        likesCount: 890,
        ordersCount: 42,
        images: [
          'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_color',
            name: 'Color Option',
            type: 'color',
            options: ['Ampersand Neon Yellow & Black', 'Matte Slate Grey', 'Rwanda Blue']
          },
          {
            id: 'var_tier',
            name: 'Fleet Package',
            type: 'model_trim',
            options: ['Commercial Moto-Taxi Edition', 'Private Commuter Spec with Smart Lock']
          }
        ],
        status: 'approved',
        tags: ['Electric Vehicle', 'EV', 'Motorcycle', 'Green Rwanda', 'Kigali SEZ'],
        createdAt: '2025-01-05T09:00:00Z',
        updatedAt: '2025-02-15T11:00:00Z'
      },
      {
        id: 'prod_vw_teramont',
        name: 'Volkswagen Teramont 4Motion SUV (Kigali Assembly)',
        slug: 'volkswagen-teramont-suv-kigali-assembly',
        businessId: 'biz_vw_rwanda',
        businessName: 'Volkswagen Mobility Solutions Rwanda',
        categoryId: 'cat_cars',
        categoryName: 'Cars & Vehicles',
        brand: 'Volkswagen',
        model: 'Teramont Highline V6',
        price: 54000000,
        currency: 'RWF',
        description: 'Assembled in Kigali Special Economic Zone. A spacious 7-seater full-size SUV equipped with 3.6L V6 FSI engine, 4Motion All-Wheel Drive, panoramic sunroof, digital cockpit, and cutting-edge driver assistance systems.',
        shortDescription: '7-Seater Luxury SUV with V6 4Motion AWD assembled at Kigali Prime SEZ.',
        specifications: {
          year: 2025,
          engineCapacity: '3.6L V6 FSI (280 HP)',
          fuelType: 'Petrol',
          transmission: 'Automatic',
          condition: 'Locally Assembled',
          mileage: '15 km (Factory Delivery)',
          color: 'Tourmaline Blue Metallic',
          warranty: '5 Years / 100,000 km VW Rwanda Warranty',
          originDistrict: 'Kigali (Gasabo SEZ)'
        },
        location: 'Kigali',
        district: 'Gasabo',
        availability: 'made_to_order',
        stockQuantity: 4,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: false,
        views: 2150,
        likesCount: 420,
        ordersCount: 8,
        images: [
          'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_paint',
            name: 'Exterior Metallic Finish',
            type: 'color',
            options: ['Tourmaline Blue', 'Deep Black Pearl', 'Pure White', 'Pyrite Silver']
          }
        ],
        status: 'approved',
        tags: ['Automotive', 'Volkswagen', 'SUV', 'Kigali Assembled', 'Luxury Car'],
        createdAt: '2025-01-12T14:00:00Z',
        updatedAt: '2025-02-14T09:00:00Z'
      },
      {
        id: 'prod_agaseke_peace_basket',
        name: 'Traditional Royal Agaseke Peace Basket (Large Masterpiece)',
        slug: 'traditional-royal-agaseke-peace-basket-large',
        businessId: 'biz_gahaya_links',
        businessName: 'Gahaya Links Artisans',
        categoryId: 'cat_art',
        categoryName: 'Art & Handcrafts',
        brand: 'Gahaya Links',
        model: 'Royal Urwibutso Heritage',
        price: 45000,
        originalPrice: 50000,
        currency: 'RWF',
        description: 'The iconic symbol on the National Seal of Rwanda representing unity, peace, and abundance. Tightly coiled using native sisal fibers extracted from agave plants, woven with sweetgrass, and hand-dyed with plant and earth pigments.',
        shortDescription: 'Iconic hand-woven Rwandan peace basket crafted from natural sisal & sweetgrass.',
        specifications: {
          material: 'Natural Sisal & Dried Rwandan Sweetgrass',
          dimensions: 'Height: 38cm, Base Diameter: 22cm',
          originDistrict: 'Kigali / Bugesera Weavers Collective',
          craftTime: 'Approximately 28 days of hand-weaving',
          dyes: 'Organic plant & non-toxic earth dyes'
        },
        location: 'Kigali',
        district: 'Kicukiro',
        availability: 'in_stock',
        stockQuantity: 45,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 3100,
        likesCount: 780,
        ordersCount: 220,
        images: [
          'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_pattern',
            name: 'Symbolic Motif',
            type: 'material',
            options: ['Traditional Zigzag (Ubumwe)', 'Sunburst (Imirasire)', 'Diamond Royalty']
          },
          {
            id: 'var_size',
            name: 'Dimensions',
            type: 'size',
            options: ['Medium (28cm Height)', 'Large Royal (38cm Height)', 'Grand Centerpiece (50cm)']
          }
        ],
        status: 'approved',
        tags: ['Agaseke', 'Artisan', 'Peace Basket', 'Handmade', 'Cultural Heritage'],
        createdAt: '2025-01-08T10:00:00Z',
        updatedAt: '2025-02-18T16:00:00Z'
      },
      {
        id: 'prod_akabanga_hot_oil',
        name: 'Akabanga Original Rwandan Chili Oil (Pack of 6 x 20ml)',
        slug: 'akabanga-original-rwandan-chili-oil-pack-of-6',
        businessId: 'biz_akabanga',
        businessName: 'Enterprise Urwibutso (SINA Gerard)',
        categoryId: 'cat_food',
        categoryName: 'Food & Beverages',
        brand: 'Akabanga',
        model: 'Golden Dropper 20ml',
        price: 9000,
        currency: 'RWF',
        description: 'The legendary yellow scotch bonnet chili oil known throughout East Africa and the diaspora. Made with 80% concentrated chili extract and 20% vegetable oil. Just a single drop adds fiery warmth and rich pepper aroma to any dish.',
        shortDescription: 'World-famous concentrated Rwandan scotch bonnet chili oil in iconic dropper bottles.',
        specifications: {
          volume: 'Pack of 6 x 20ml dropper bottles',
          ingredients: '80% Yellow Bird\'s Eye & Scotch Bonnet Chili Extract, 20% Refined Vegetable Oil',
          originDistrict: 'Rulindo District (Northern Province)',
          expiryMonths: 24,
          spicinessLevel: 'Very High (150,000 - 300,000 Scoville)'
        },
        location: 'Rulindo & Kigali',
        district: 'Rulindo',
        availability: 'in_stock',
        stockQuantity: 300,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 5200,
        likesCount: 1250,
        ordersCount: 680,
        images: [
          'https://images.unsplash.com/photo-1589135233689-d56d15b74b12?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_pack',
            name: 'Package Option',
            type: 'weight',
            options: ['Single 20ml Bottle', 'Pack of 6 Bottles', 'Chef Master Carton (24 Bottles)']
          }
        ],
        status: 'approved',
        tags: ['Akabanga', 'Chili', 'Hot Sauce', 'Food', 'Nyirangarama'],
        createdAt: '2025-01-02T08:00:00Z',
        updatedAt: '2025-02-18T11:00:00Z'
      },
      {
        id: 'prod_uzuri_sandals',
        name: 'Uzuri K&Y Safari Handcrafted Leather & Tire-Sole Sandals',
        slug: 'uzuri-safari-handcrafted-leather-sandals',
        businessId: 'biz_uzuri_ky',
        businessName: 'Uzuri K&Y Footwear',
        categoryId: 'cat_fashion',
        categoryName: 'Fashion & Clothing',
        brand: 'Uzuri K&Y',
        model: 'Safari Nomad 2025',
        price: 32000,
        originalPrice: 38000,
        currency: 'RWF',
        description: 'Eco-conscious comfort designed for everyday life. Hand-stitched with top-grain Rwandan cowhide leather, soft micro-cushioned footbed, and outsoles upcycled from decommissioned vehicle tires for unbeatable grip and durability.',
        shortDescription: 'Premium handcrafted leather sandals with upcycled tire soles.',
        specifications: {
          material: 'Genuine Rwandan Cowhide Leather & Upcycled Rubber',
          originDistrict: 'Kigali (Nyarugenge)',
          gender: 'Unisex',
          soleType: 'Tire Upcycled Anti-Slip Rubber',
          warranty: '1 Year Full Sole Replacement'
        },
        location: 'Kigali',
        district: 'Nyarugenge',
        availability: 'in_stock',
        stockQuantity: 65,
        verifiedMadeInRwanda: true,
        featured: false,
        popular: true,
        views: 1890,
        likesCount: 430,
        ordersCount: 145,
        images: [
          'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_size',
            name: 'Shoe Size (EU)',
            type: 'size',
            options: ['EU 38', 'EU 39', 'EU 40', 'EU 41', 'EU 42', 'EU 43', 'EU 44', 'EU 45']
          },
          {
            id: 'var_color',
            name: 'Leather Color',
            type: 'color',
            options: ['Caramel Tan', 'Chocolate Dark Brown', 'Midnight Black']
          }
        ],
        status: 'approved',
        tags: ['Shoes', 'Sandals', 'Leather', 'Eco-friendly', 'Uzuri'],
        createdAt: '2025-01-18T11:00:00Z',
        updatedAt: '2025-02-12T14:00:00Z'
      },
      {
        id: 'prod_ikirezi_geranium_oil',
        name: 'Ikirezi Pure Organic Bourbon Geranium Essential Oil (15ml)',
        slug: 'ikirezi-pure-organic-bourbon-geranium-essential-oil',
        businessId: 'biz_ikirezi',
        businessName: 'Ikirezi Natural Products',
        categoryId: 'cat_beauty',
        categoryName: 'Beauty & Cosmetics',
        brand: 'Ikirezi',
        model: 'Bio-Aroma Pure Distillate',
        price: 18500,
        currency: 'RWF',
        description: 'Steam-distilled from freshly harvested Pelargonium graveolens grown by farmer cooperatives in Kirehe District. Revered in aromatherapy and luxury skincare for its balancing, anti-aging, and therapeutic calming properties.',
        shortDescription: '100% steam-distilled organic geranium essential oil from Kirehe District.',
        specifications: {
          volume: '15ml Amber Glass Dropper Bottle',
          originDistrict: 'Kirehe District (Eastern Province)',
          botanicalName: 'Pelargonium graveolens cv. Bourbon',
          extractionMethod: 'Steam Distillation',
          certifications: 'ECOCERT Organic Certified'
        },
        location: 'Kirehe & Kigali',
        district: 'Kirehe',
        availability: 'in_stock',
        stockQuantity: 80,
        verifiedMadeInRwanda: true,
        featured: false,
        popular: false,
        views: 950,
        likesCount: 210,
        ordersCount: 65,
        images: [
          'https://images.unsplash.com/photo-1608248597359-0097151508db?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_size',
            name: 'Bottle Size',
            type: 'weight',
            options: ['15ml Bottle', '30ml Bottle', '100ml Spa Edition']
          }
        ],
        status: 'approved',
        tags: ['Skincare', 'Essential Oil', 'Organic', 'Aromatherapy', 'Kirehe'],
        createdAt: '2025-01-22T09:00:00Z',
        updatedAt: '2025-02-10T11:00:00Z'
      },
      {
        id: 'prod_manumetal_dining_table',
        name: 'Manumetal Handcrafted Solid Eucalyptus 8-Seater Dining Table',
        slug: 'manumetal-solid-eucalyptus-8-seater-dining-table',
        businessId: 'biz_manumetal',
        businessName: 'Manumetal Rwanda',
        categoryId: 'cat_furniture',
        categoryName: 'Furniture & Home Decor',
        brand: 'Manumetal',
        model: 'Gikondo Modern Oak-Finish',
        price: 680000,
        originalPrice: 750000,
        currency: 'RWF',
        description: 'Constructed from sustainably sourced Rwandan mature eucalyptus timber, kiln-dried to perfection, with a matte protective lacquer finish and industrial powdered steel black legs. Includes 8 matching chairs.',
        shortDescription: '8-seater kiln-dried solid eucalyptus timber table with powdered steel frame.',
        specifications: {
          material: 'Kiln-Dried Rwandan Eucalyptus & Powder-Coated Steel',
          dimensions: 'Length: 240cm x Width: 100cm x Height: 76cm',
          originDistrict: 'Kigali (Kicukiro - Gikondo)',
          warranty: '10 Years Structural Warranty',
          capacity: '8-10 Persons'
        },
        location: 'Kigali',
        district: 'Kicukiro',
        availability: 'made_to_order',
        stockQuantity: 5,
        verifiedMadeInRwanda: true,
        featured: false,
        popular: true,
        views: 1320,
        likesCount: 290,
        ordersCount: 22,
        images: [
          'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_finish',
            name: 'Wood Stain Finish',
            type: 'material',
            options: ['Natural Golden Eucalyptus', 'Dark Walnut Stain', 'Smoked Espresso']
          }
        ],
        status: 'approved',
        tags: ['Furniture', 'Wood', 'Dining Table', 'Handcrafted', 'Manumetal'],
        createdAt: '2025-01-25T13:00:00Z',
        updatedAt: '2025-02-16T10:00:00Z'
      },
      {
        id: 'prod_inyange_milk_case',
        name: 'Inyange Fresh Whole Milk (Carton of 12 x 1L Tetrapak)',
        slug: 'inyange-fresh-whole-milk-12x1l',
        businessId: 'biz_inyange',
        businessName: 'Inyange Industries Ltd',
        businessLogo: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80',
        categoryId: 'cat_food',
        categoryName: 'Food & Beverages',
        brand: 'Inyange',
        model: 'UHT Whole Milk 1L',
        price: 15600,
        originalPrice: 16800,
        currency: 'RWF',
        description: '100% pure Rwandan cow milk collected daily from Gicumbi and Nyagatare dairy farms, homogenized, pasteurized, and aseptically packaged in eco-friendly Tetrapak bricks.',
        shortDescription: '12x 1L fresh homogenized Rwandan whole cow milk.',
        specifications: {
          volume: '12 x 1 Litre Tetrapaks',
          fatContent: '3.25% Full Cream',
          originDistrict: 'Kicukiro (Masaka) & Nyagatare',
          shelfLife: '6 Months Room Temp',
          certifications: 'RSB Standard Quality Mark'
        },
        location: 'Kigali & Nationwide',
        district: 'Kicukiro',
        availability: 'in_stock',
        stockQuantity: 240,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 4120,
        likesCount: 950,
        ordersCount: 512,
        images: [
          'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_type',
            name: 'Fat Composition',
            type: 'material',
            options: ['Full Cream Whole Milk', 'Low Fat (1.5%)', 'Skimmed']
          }
        ],
        status: 'approved',
        tags: ['Dairy', 'Milk', 'Inyange', 'Masaka', 'Healthy'],
        createdAt: '2025-01-03T09:00:00Z',
        updatedAt: '2025-02-18T10:00:00Z'
      },
      {
        id: 'prod_inyange_juice_passion',
        name: 'Inyange Pure Passion & Mango Nectar (12 x 1L)',
        slug: 'inyange-pure-passion-mango-nectar',
        businessId: 'biz_inyange',
        businessName: 'Inyange Industries Ltd',
        businessLogo: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=300&q=80',
        categoryId: 'cat_food',
        categoryName: 'Food & Beverages',
        brand: 'Inyange',
        model: 'Tropical Nectar 1L',
        price: 18000,
        currency: 'RWF',
        description: 'Made from sun-ripened Rwandan passion fruits and sweet mangoes grown by cooperatives in the Eastern Province. No artificial preservatives or colorants.',
        shortDescription: 'Natural Rwandan passion fruit & mango juice in 1L packaging.',
        specifications: {
          volume: 'Case of 12 x 1L Bottles',
          ingredients: 'Natural Passion Fruit & Mango Puree, Filtered Water, Cane Sugar',
          originDistrict: 'Kicukiro (Masaka)',
          storage: 'Store in cool place, refrigerate after opening'
        },
        location: 'Kigali',
        district: 'Kicukiro',
        availability: 'in_stock',
        stockQuantity: 180,
        verifiedMadeInRwanda: true,
        featured: false,
        popular: true,
        views: 2600,
        likesCount: 620,
        ordersCount: 310,
        images: [
          'https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_flavor',
            name: 'Fruit Flavor',
            type: 'material',
            options: ['Passion Fruit & Mango', 'Pure Apple Nectar', 'Pineapple Juice']
          }
        ],
        status: 'approved',
        tags: ['Juice', 'Inyange', 'Fruit', 'Beverage'],
        createdAt: '2025-01-05T08:00:00Z',
        updatedAt: '2025-02-15T12:00:00Z'
      },
      {
        id: 'prod_rwanda_tea_rukeri',
        name: 'Rwanda Mountain Tea - Rukeri Single Estate Orthodox Black Tea (250g Tin)',
        slug: 'rwanda-mountain-tea-rukeri-estate-250g',
        businessId: 'biz_rwanda_tea',
        businessName: 'Rwanda Mountain Tea Ltd',
        businessLogo: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=300&q=80',
        categoryId: 'cat_food',
        categoryName: 'Food & Beverages',
        brand: 'Rwanda Mountain Tea',
        model: 'Golden Leaf Reserve',
        price: 8500,
        currency: 'RWF',
        description: 'Cultivated at over 2,000 meters in high volcanic soil. This whole-leaf Orange Pekoe black tea delivers a rich amber liquor with distinct floral brightness and malty finish.',
        shortDescription: 'World-acclaimed whole-leaf Orthodox Rwandan black tea in decorative tin.',
        specifications: {
          weight: '250g / 8.8 oz',
          originDistrict: 'Rulindo & Gicumbi (Highland Estates)',
          grade: 'Fine Tippy Golden Flowery Orange Pekoe (TGFOP)',
          elevation: '2,100m above sea level'
        },
        location: 'Kigali & Rulindo',
        district: 'Nyarugenge',
        availability: 'in_stock',
        stockQuantity: 110,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 1980,
        likesCount: 510,
        ordersCount: 195,
        images: [
          'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_size',
            name: 'Packaging',
            type: 'weight',
            options: ['250g Embossed Tin', '500g Roaster Pack', '100 Pyramid Tea Bags']
          }
        ],
        status: 'approved',
        tags: ['Tea', 'Black Tea', 'RMT', 'Organic', 'Export Quality'],
        createdAt: '2025-01-08T09:00:00Z',
        updatedAt: '2025-02-17T14:00:00Z'
      },
      {
        id: 'prod_mara_z1',
        name: 'Mara Z1 4G AI Smartphone (128GB Storage, 6GB RAM, Octa-Core)',
        slug: 'mara-z1-smartphone-128gb',
        businessId: 'biz_mara',
        businessName: 'Mara Phones Rwanda',
        businessLogo: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=300&q=80',
        categoryId: 'cat_tech',
        categoryName: 'Electronics & Technology',
        brand: 'Mara Phones',
        model: 'Mara Z1 Pro',
        price: 175000,
        originalPrice: 195000,
        currency: 'RWF',
        description: 'Assembled in Kigali Special Economic Zone. Powered by MediaTek Helio Octa-Core processor, 6.5-inch HD+ IPS display, 48MP AI Triple Camera, 5000mAh long-lasting battery, and clean Android OS.',
        shortDescription: 'Kigali-assembled 4G smartphone with 48MP AI camera & 5000mAh battery.',
        specifications: {
          storage: '128GB ROM (Expandable up to 512GB)',
          ram: '6GB RAM',
          batteryLife: '5,000mAh with 18W Fast Charging',
          originDistrict: 'Kigali (Gasabo SEZ)',
          warranty: '2 Years Manufacturer Warranty & Kigali Service Hub'
        },
        location: 'Kigali',
        district: 'Gasabo',
        availability: 'in_stock',
        stockQuantity: 35,
        verifiedMadeInRwanda: true,
        featured: true,
        popular: true,
        views: 3890,
        likesCount: 820,
        ordersCount: 78,
        images: [
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_color',
            name: 'Device Color',
            type: 'color',
            options: ['Kigali Obsidian Black', 'Virunga Emerald Green', 'Midnight Blue']
          }
        ],
        status: 'approved',
        tags: ['Smartphone', 'Tech', 'Mara Phones', 'Android', 'SEZ'],
        createdAt: '2025-01-11T11:00:00Z',
        updatedAt: '2025-02-16T15:00:00Z'
      },
      {
        id: 'prod_haute_baso_earrings',
        name: 'Haute Baso Handcrafted Ankole Horn & Brass Geometric Earrings',
        slug: 'haute-baso-ankole-horn-brass-earrings',
        businessId: 'biz_haute_baso',
        businessName: 'Haute Baso Design Studio',
        businessLogo: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
        categoryId: 'cat_art',
        categoryName: 'Art & Handcrafts',
        brand: 'Haute Baso',
        model: 'Inyange Horn Collection',
        price: 26000,
        currency: 'RWF',
        description: 'Upcycled from ethically sourced Rwandan Ankole cow horn, hand-carved, sanded to a glassy sheen, and set in hypoallergenic recycled brass. Inspired by royal Rwandan symmetry.',
        shortDescription: 'Ethical hand-carved Ankole horn & brass geometric statement jewelry.',
        specifications: {
          material: 'Natural Ankole Cow Horn & Recycled Brass',
          weight: '12g (Ultra Lightweight)',
          originDistrict: 'Kigali (Gasabo)',
          artisan: 'Women Artisan Cooperative in Nyarutarama'
        },
        location: 'Kigali',
        district: 'Gasabo',
        availability: 'in_stock',
        stockQuantity: 40,
        verifiedMadeInRwanda: true,
        featured: false,
        popular: true,
        views: 1450,
        likesCount: 380,
        ordersCount: 88,
        images: [
          'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=800&q=80'
        ],
        variants: [
          {
            id: 'var_shade',
            name: 'Natural Horn Shade',
            type: 'color',
            options: ['Marbled White & Charcoal', 'Rich Amber Honey', 'Jet Black']
          }
        ],
        status: 'approved',
        tags: ['Jewelry', 'Fashion', 'Handmade', 'Horn', 'Haute Baso'],
        createdAt: '2025-01-14T10:00:00Z',
        updatedAt: '2025-02-18T14:00:00Z'
      }
    ];

    // 5. Orders
    this.orders = [
      {
        id: 'ord_1001',
        orderNumber: 'RWA-2025-1001',
        customerId: 'usr_customer_1',
        customerName: 'Eric Mutsinzi',
        customerEmail: 'eric.customer@gmail.com',
        customerPhone: '+250 788 555 777',
        deliveryDistrict: 'Gasabo (Kimihurura)',
        deliveryAddress: 'KG 674 St, House 14, Kimihurura, Kigali',
        businessId: 'biz_moshions',
        businessName: 'Moshions Rwanda',
        items: [
          {
            productId: 'prod_moshions_shirt',
            name: 'Mizero Signature Embroidered Linen Shirt',
            price: 85000,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
            selectedVariants: { Size: 'L (42)', 'Color Tone': 'Sandstone Beige' }
          }
        ],
        totalAmount: 85000,
        currency: 'RWF',
        status: 'processing',
        paymentMethod: 'mtn_momo',
        paymentStatus: 'paid',
        paymentPhone: '+250 788 555 777',
        transactionRef: 'MOMO-RW-908214',
        notes: 'Please wrap nicely as this is a gift for my brother in Kigali.',
        contactMethodPreference: 'whatsapp',
        createdAt: '2025-02-17T14:15:00Z',
        updatedAt: '2025-02-18T09:00:00Z'
      },
      {
        id: 'ord_1002',
        orderNumber: 'RWA-2025-1002',
        customerId: 'usr_customer_1',
        customerName: 'Eric Mutsinzi',
        customerEmail: 'eric.customer@gmail.com',
        customerPhone: '+250 788 555 777',
        deliveryDistrict: 'Gasabo',
        deliveryAddress: 'KG 9 Ave, Gaculiro 2020 Estate, Kigali',
        businessId: 'biz_question_coffee',
        businessName: 'Question Coffee Rwanda',
        items: [
          {
            productId: 'prod_question_coffee_bourbon',
            name: 'Question Coffee Gakenke Single Origin Bourbon Beans (500g)',
            price: 16500,
            quantity: 2,
            image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
            selectedVariants: { 'Grind Type': 'Medium (Filter / V60)', 'Packaging Size': '500g Bag' }
          },
          {
            productId: 'prod_akabanga_hot_oil',
            name: 'Akabanga Original Rwandan Chili Oil (Pack of 6 x 20ml)',
            price: 9000,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1589135233689-d56d15b74b12?auto=format&fit=crop&w=800&q=80',
            selectedVariants: { 'Package Option': 'Pack of 6 Bottles' }
          }
        ],
        totalAmount: 42000,
        currency: 'RWF',
        status: 'delivered',
        paymentMethod: 'airtel_money',
        paymentStatus: 'paid',
        paymentPhone: '+250 733 555 777',
        transactionRef: 'AIRTEL-RW-410982',
        notes: 'Call on arrival at the security gate.',
        contactMethodPreference: 'phone',
        createdAt: '2025-02-14T10:00:00Z',
        updatedAt: '2025-02-15T16:30:00Z'
      },
      {
        id: 'ord_1003',
        orderNumber: 'RWA-2025-1003',
        customerId: 'usr_customer_1',
        customerName: 'Eric Mutsinzi',
        customerEmail: 'eric.customer@gmail.com',
        customerPhone: '+250 788 555 777',
        deliveryDistrict: 'Kicukiro (Niboye)',
        deliveryAddress: 'KK 15 Rd, Kigali',
        businessId: 'biz_gahaya_links',
        businessName: 'Gahaya Links Artisans',
        items: [
          {
            productId: 'prod_agaseke_peace_basket',
            name: 'Traditional Royal Agaseke Peace Basket (Large Masterpiece)',
            price: 45000,
            quantity: 1,
            image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=800&q=80',
            selectedVariants: { 'Symbolic Motif': 'Traditional Zigzag (Ubumwe)', Dimensions: 'Large Royal (38cm Height)' }
          }
        ],
        totalAmount: 45000,
        currency: 'RWF',
        status: 'confirmed',
        paymentMethod: 'bk_quick',
        paymentStatus: 'paid',
        transactionRef: 'BK-TRF-771923',
        notes: 'Please include the certificate of Rwandan artisan origin.',
        contactMethodPreference: 'whatsapp',
        createdAt: '2025-02-18T08:00:00Z',
        updatedAt: '2025-02-18T11:00:00Z'
      }
    ];

    // 6. Reviews
    this.reviews = [
      {
        id: 'rev_1',
        productId: 'prod_moshions_shirt',
        userId: 'usr_customer_1',
        userName: 'Eric Mutsinzi',
        userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
        rating: 5,
        comment: 'Outstanding quality and stitching! The linen feels very light and breathable in Kigali weather, and the geometric motifs get compliments everywhere I travel.',
        verifiedPurchase: true,
        createdAt: '2025-02-18T10:00:00Z'
      },
      {
        id: 'rev_2',
        productId: 'prod_question_coffee_bourbon',
        userId: 'usr_customer_1',
        userName: 'Eric Mutsinzi',
        userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
        rating: 5,
        comment: 'One of the best single-origin coffees on earth. The sweet citrus notes and clean aftertaste make my morning brew delightful. Proudly Made in Rwanda!',
        verifiedPurchase: true,
        createdAt: '2025-02-16T08:30:00Z'
      }
    ];

    // 7. Activity Logs
    this.activityLogs = [
      {
        id: uuidv4(),
        userId: 'usr_super_admin',
        userName: 'Jean-Paul Habimana (Super Admin)',
        userRole: 'super_admin',
        action: 'VERIFY_BUSINESS',
        description: 'Admin verified Moshions Rwanda as Official Made in Rwanda Brand.',
        entityType: 'business',
        entityId: 'biz_moshions',
        timestamp: '2025-02-18T09:30:00Z'
      },
      {
        id: uuidv4(),
        userId: 'usr_customer_1',
        userName: 'Eric Mutsinzi',
        userRole: 'customer',
        action: 'CREATE_ORDER',
        description: 'Customer placed order RWA-2025-1001 for Mizero Linen Shirt (85,000 Frw).',
        entityType: 'order',
        entityId: 'ord_1001',
        timestamp: '2025-02-17T14:15:00Z'
      },
      {
        id: uuidv4(),
        userId: 'usr_biz_moshions',
        userName: 'Moses Turahirwa',
        userRole: 'business_owner',
        action: 'UPDATE_PRODUCT',
        description: 'Moshions updated stock availability for Mizero Signature Linen Shirt.',
        entityType: 'product',
        entityId: 'prod_moshions_shirt',
        timestamp: '2025-02-16T11:20:00Z'
      },
      {
        id: uuidv4(),
        userId: 'usr_super_admin',
        userName: 'Jean-Paul Habimana',
        userRole: 'super_admin',
        action: 'APPROVE_PRODUCT',
        description: 'Admin approved Ampersand Model 2 Electric Motorcycle listing.',
        entityType: 'product',
        entityId: 'prod_ampersand_moto',
        timestamp: '2025-02-15T15:00:00Z'
      }
    ];

    // 8. Notifications
    this.notifications = [
      {
        id: uuidv4(),
        title: 'New Customer Order Received',
        message: 'Order #RWA-2025-1001 (85,000 Frw) was submitted by Eric Mutsinzi.',
        type: 'order',
        read: false,
        link: '/admin/orders',
        createdAt: '2025-02-17T14:15:00Z'
      },
      {
        id: uuidv4(),
        title: 'Business Verification Requested',
        message: 'Inziza Botanical Organics submitted official RDB registration documents for verification.',
        type: 'business_verification',
        read: false,
        link: '/admin/businesses',
        createdAt: '2025-02-16T10:00:00Z'
      },
      {
        id: uuidv4(),
        title: 'New Product Pending Review',
        message: 'Cimerwa Cement added Eco-Tile High Endurance Blend.',
        type: 'product_approval',
        read: true,
        link: '/admin/products',
        createdAt: '2025-02-14T08:00:00Z'
      }
    ];
  }

  // Helper SQL generation for users/admins wanting to export to real MySQL / Cloud SQL
  generateMySQLSchema(): { schemaSql: string; seedSql: string } {
    const schemaSql = `-- ==========================================================
-- MADE IN RWANDA MARKETPLACE RELATIONAL DATABASE SCHEMA (MySQL 8.0+)
-- ==========================================================

DROP TABLE IF EXISTS reviews;
DROP TABLE IF EXISTS favorites;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS product_variants;
DROP TABLE IF EXISTS product_images;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS businesses;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS activity_logs;
DROP TABLE IF EXISTS admin_notifications;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS site_settings;

CREATE TABLE users (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  role ENUM('super_admin', 'admin', 'business_owner', 'customer') DEFAULT 'customer',
  location VARCHAR(100),
  avatar TEXT,
  status ENUM('active', 'disabled') DEFAULT 'active',
  business_id VARCHAR(64),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  icon_name VARCHAR(50),
  description TEXT,
  image TEXT,
  featured BOOLEAN DEFAULT FALSE,
  item_count INT DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE businesses (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  tagline TEXT,
  logo TEXT,
  cover_image TEXT,
  description TEXT,
  category VARCHAR(100),
  location VARCHAR(100),
  district VARCHAR(100),
  address TEXT,
  phone VARCHAR(50),
  email VARCHAR(255),
  website VARCHAR(255),
  whatsapp VARCHAR(50),
  opening_hours VARCHAR(100),
  verified BOOLEAN DEFAULT FALSE,
  featured BOOLEAN DEFAULT FALSE,
  status ENUM('approved', 'pending', 'rejected', 'suspended') DEFAULT 'approved',
  rating DECIMAL(3,2) DEFAULT 5.0,
  reviews_count INT DEFAULT 0,
  owner_id VARCHAR(64),
  founded_year INT,
  employees_count VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE products (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  business_id VARCHAR(64) NOT NULL,
  category_id VARCHAR(64) NOT NULL,
  brand VARCHAR(100),
  model VARCHAR(100),
  price DECIMAL(15,2) NOT NULL,
  original_price DECIMAL(15,2),
  currency VARCHAR(10) DEFAULT 'RWF',
  short_description TEXT,
  description LONGTEXT,
  specifications JSON,
  location VARCHAR(100),
  district VARCHAR(100),
  availability ENUM('in_stock', 'made_to_order', 'out_of_stock', 'pre_order') DEFAULT 'in_stock',
  stock_quantity INT DEFAULT 0,
  verified_made_in_rwanda BOOLEAN DEFAULT TRUE,
  featured BOOLEAN DEFAULT FALSE,
  popular BOOLEAN DEFAULT FALSE,
  views_count INT DEFAULT 0,
  likes_count INT DEFAULT 0,
  orders_count INT DEFAULT 0,
  status ENUM('approved', 'pending', 'rejected', 'hidden') DEFAULT 'approved',
  tags JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL,
  image_url TEXT NOT NULL,
  sort_order INT DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE orders (
  id VARCHAR(64) PRIMARY KEY,
  order_number VARCHAR(50) UNIQUE NOT NULL,
  customer_id VARCHAR(64) NOT NULL,
  customer_name VARCHAR(255) NOT NULL,
  customer_email VARCHAR(255),
  customer_phone VARCHAR(50),
  delivery_district VARCHAR(100),
  delivery_address TEXT,
  business_id VARCHAR(64) NOT NULL,
  business_name VARCHAR(255),
  items JSON NOT NULL,
  total_amount DECIMAL(15,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'RWF',
  status ENUM('pending', 'confirmed', 'processing', 'ready', 'delivered', 'cancelled') DEFAULT 'pending',
  notes TEXT,
  contact_preference ENUM('phone', 'whatsapp', 'email') DEFAULT 'whatsapp',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (business_id) REFERENCES businesses(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE favorites (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64) NOT NULL,
  product_id VARCHAR(64) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_product (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE reviews (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  user_name VARCHAR(255) NOT NULL,
  user_avatar TEXT,
  rating INT NOT NULL,
  comment TEXT,
  verified_purchase BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE activity_logs (
  id VARCHAR(64) PRIMARY KEY,
  user_id VARCHAR(64),
  user_name VARCHAR(255),
  user_role VARCHAR(50),
  action VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  entity_type VARCHAR(50),
  entity_id VARCHAR(64),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE admin_notifications (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  link TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

    const seedSql = `-- ==========================================================
-- MADE IN RWANDA SEED DATA (Authentic Rwandan Businesses & Products)
-- ==========================================================

INSERT INTO categories (id, name, slug, icon_name, description, image, featured, item_count) VALUES
('cat_fashion', 'Fashion & Clothing', 'fashion-clothing', 'Shirt', 'Bespoke apparel, traditional Umushanana, leather shoes.', 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b', 1, 42),
('cat_food', 'Food & Beverages', 'food-beverages', 'Coffee', 'High-altitude Arabica coffee, pure honey, Akabanga chilli.', 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd', 1, 56),
('cat_cars', 'Cars & Vehicles', 'cars-vehicles', 'Car', 'Locally assembled VWs, Ampersand EV motorcycles.', 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341', 1, 18),
('cat_art', 'Art & Handcrafts', 'art-handcrafts', 'Palette', 'Iconic Agaseke peace baskets, Imigongo paintings.', 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675', 1, 49);

INSERT INTO businesses (id, name, slug, tagline, category, location, district, phone, email, verified, featured, status, rating) VALUES
('biz_moshions', 'Moshions Rwanda', 'moshions-rwanda', 'Luxury African fashion & heritage tailoring', 'Fashion & Clothing', 'Kigali', 'Gasabo', '+250788388900', 'sales@moshions.rw', 1, 1, 'approved', 4.9),
('biz_question_coffee', 'Question Coffee Rwanda', 'question-coffee', 'Single origin specialty coffee empowering women farmers', 'Food & Beverages', 'Kigali', 'Gasabo', '+250781456789', 'info@questioncoffee.rw', 1, 1, 'approved', 4.8),
('biz_ampersand', 'Ampersand Electric Mobility', 'ampersand-e-mobility', 'Zero-emission electric motorcycles made in Kigali', 'Cars & Vehicles', 'Kigali', 'Kicukiro', '+250789999100', 'contact@ampersand.solar', 1, 1, 'approved', 4.9);
`;

    return { schemaSql, seedSql };
  }
}

export const db = new Database();

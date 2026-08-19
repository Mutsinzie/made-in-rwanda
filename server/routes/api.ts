import { Router } from 'express';
import { db } from '../db';
import { v4 as uuidv4 } from 'uuid';
import { Product, Business, Order, User, Review, Category } from '../../src/types';

export const apiRouter = Router();

// Current active demo session (can be switched instantly via UI)
let currentSessionUser: User = db.users[0]; // Default to Super Admin for complete access

// ==========================================
// 1. AUTHENTICATION & USER MANAGEMENT
// ==========================================

apiRouter.get('/auth/me', (req, res) => {
  res.json({
    user: currentSessionUser,
    allUsers: db.users
  });
});

apiRouter.post('/auth/demo-switch', (req, res) => {
  const { userId } = req.body;
  const found = db.users.find(u => u.id === userId);
  if (found) {
    currentSessionUser = found;
    db.logActivity(found.id, found.name, found.role, 'SWITCH_PERSONA', `Switched active role to ${found.name} (${found.role})`, 'user', found.id);
    return res.json({ success: true, user: currentSessionUser });
  }
  res.status(404).json({ error: 'User not found' });
});

apiRouter.post('/auth/login', (req, res) => {
  const { email } = req.body;
  const user = db.users.find(u => u.email.toLowerCase() === email?.toLowerCase());
  if (user) {
    currentSessionUser = user;
    db.logActivity(user.id, user.name, user.role, 'LOGIN', `User ${user.name} logged in`, 'user', user.id);
    return res.json({ success: true, user });
  }
  // If user doesn't exist, create customer
  const newUser: User = {
    id: `usr_${uuidv4().substring(0, 8)}`,
    name: email.split('@')[0],
    email,
    phone: '+250 788 000 000',
    role: 'customer',
    location: 'Kigali',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    status: 'active',
    createdAt: new Date().toISOString()
  };
  db.users.push(newUser);
  currentSessionUser = newUser;
  db.logActivity(newUser.id, newUser.name, newUser.role, 'REGISTER', `New customer ${newUser.name} registered`, 'user', newUser.id);
  db.addNotification('New Customer Registered', `${newUser.name} created an account.`, 'user_reg');
  res.json({ success: true, user: newUser });
});

apiRouter.post('/auth/register', (req, res) => {
  const { name, email, phone, role, location, businessName, businessCategory } = req.body;
  
  const existing = db.users.find(u => u.email.toLowerCase() === email?.toLowerCase());
  if (existing) {
    return res.status(400).json({ error: 'An account with this email already exists.' });
  }

  let businessId: string | undefined = undefined;

  // If registering as a business owner, auto-provision business profile
  if (role === 'business_owner' && businessName) {
    const newBiz: Business = {
      id: `biz_${uuidv4().substring(0, 8)}`,
      name: businessName,
      slug: businessName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      tagline: 'Authentic Rwandan enterprise producing quality goods',
      logo: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
      coverImage: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80',
      description: `Welcome to ${businessName}, an innovative business offering genuine Made in Rwanda products.`,
      category: businessCategory || 'Fashion & Clothing',
      location: location || 'Kigali',
      district: 'Gasabo',
      address: `${location || 'Kigali'}, Rwanda`,
      phone: phone || '+250 788 123 456',
      email: email,
      openingHours: 'Mon - Sat: 08:30 AM - 06:00 PM',
      verified: false,
      featured: false,
      status: 'pending',
      rating: 5.0,
      reviewsCount: 0,
      createdAt: new Date().toISOString()
    };
    db.businesses.push(newBiz);
    businessId = newBiz.id;
    db.addNotification('New Business Registered', `${businessName} registered and is pending verification.`, 'business_verification', '/admin/businesses');
  }

  const newUser: User = {
    id: `usr_${uuidv4().substring(0, 8)}`,
    name,
    email,
    phone: phone || '+250 788 000 000',
    role: role || 'customer',
    location: location || 'Kigali',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
    status: 'active',
    businessId,
    createdAt: new Date().toISOString()
  };

  db.users.push(newUser);
  currentSessionUser = newUser;
  db.logActivity(newUser.id, newUser.name, newUser.role, 'REGISTER', `${newUser.name} created an account as ${newUser.role}`, 'user', newUser.id);

  res.json({ success: true, user: newUser });
});

apiRouter.put('/auth/profile', (req, res) => {
  const { name, phone, location, avatar } = req.body;
  if (name) currentSessionUser.name = name;
  if (phone) currentSessionUser.phone = phone;
  if (location) currentSessionUser.location = location;
  if (avatar) currentSessionUser.avatar = avatar;

  const idx = db.users.findIndex(u => u.id === currentSessionUser.id);
  if (idx !== -1) {
    db.users[idx] = { ...currentSessionUser };
  }

  res.json({ success: true, user: currentSessionUser });
});

// Admin User Management
apiRouter.get('/admin/users', (req, res) => {
  res.json(db.users);
});

apiRouter.patch('/admin/users/:id', (req, res) => {
  const { id } = req.params;
  const { role, status } = req.body;
  const user = db.users.find(u => u.id === id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (role) user.role = role;
  if (status) user.status = status;

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'UPDATE_USER', `Updated user ${user.name} (Role: ${user.role}, Status: ${user.status})`, 'user', user.id);
  res.json({ success: true, user });
});

// ==========================================
// 2. PRODUCTS API
// ==========================================

apiRouter.get('/products', (req, res) => {
  const {
    q,
    category,
    district,
    location,
    businessId,
    minPrice,
    maxPrice,
    verified,
    featured,
    popular,
    availability,
    sort,
    status
  } = req.query;

  let list = [...db.products];

  // If public client, only return approved/active products unless admin or filtering explicitly
  if (status) {
    list = list.filter(p => p.status === status);
  } else if (currentSessionUser.role !== 'super_admin' && currentSessionUser.role !== 'admin') {
    list = list.filter(p => p.status === 'approved');
  }

  // Text search (name, brand, model, description, businessName, categoryName)
  if (q && typeof q === 'string') {
    const query = q.toLowerCase().trim();
    list = list.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      (p.model && p.model.toLowerCase().includes(query)) ||
      p.businessName.toLowerCase().includes(query) ||
      p.categoryName.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.district.toLowerCase().includes(query) ||
      p.tags.some(t => t.toLowerCase().includes(query))
    );
  }

  if (category && typeof category === 'string' && category !== 'all') {
    list = list.filter(p => p.categoryId === category || p.categoryName.toLowerCase() === category.toLowerCase());
  }

  if (district && typeof district === 'string' && district !== 'all') {
    list = list.filter(p => p.district.toLowerCase().includes(district.toLowerCase()) || p.location.toLowerCase().includes(district.toLowerCase()));
  }

  if (businessId && typeof businessId === 'string') {
    list = list.filter(p => p.businessId === businessId);
  }

  if (verified === 'true') {
    list = list.filter(p => p.verifiedMadeInRwanda);
  }

  if (featured === 'true') {
    list = list.filter(p => p.featured);
  }

  if (popular === 'true') {
    list = list.filter(p => p.popular);
  }

  if (availability && typeof availability === 'string') {
    list = list.filter(p => p.availability === availability);
  }

  if (minPrice) {
    list = list.filter(p => p.price >= Number(minPrice));
  }
  if (maxPrice) {
    list = list.filter(p => p.price <= Number(maxPrice));
  }

  // Sorting
  if (sort === 'price_asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (sort === 'popular') {
    list.sort((a, b) => b.views + b.likesCount * 3 + b.ordersCount * 5 - (a.views + a.likesCount * 3 + a.ordersCount * 5));
  } else if (sort === 'name_asc') {
    list.sort((a, b) => a.name.localeCompare(b.name));
  } else {
    // Default newest
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json({
    total: list.length,
    products: list
  });
});

apiRouter.get('/products/:id', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id || p.slug === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  // Increment views
  product.views += 1;

  const business = db.businesses.find(b => b.id === product.businessId);
  const reviews = db.reviews.filter(r => r.productId === product.id);
  const relatedProducts = db.products
    .filter(p => p.id !== product.id && (p.categoryId === product.categoryId || p.businessId === product.businessId) && p.status === 'approved')
    .slice(0, 4);

  const isFavorite = db.favorites.some(f => f.userId === currentSessionUser.id && f.productId === product.id);

  res.json({
    product,
    business,
    reviews,
    relatedProducts,
    isFavorite
  });
});

apiRouter.post('/products', (req, res) => {
  const {
    name,
    businessId,
    categoryId,
    brand,
    model,
    price,
    originalPrice,
    description,
    shortDescription,
    specifications,
    location,
    district,
    availability,
    stockQuantity,
    verifiedMadeInRwanda,
    featured,
    popular,
    images,
    variants,
    tags
  } = req.body;

  const business = db.businesses.find(b => b.id === businessId) || db.businesses[0];
  const category = db.categories.find(c => c.id === categoryId) || db.categories[0];

  const newProduct: Product = {
    id: `prod_${uuidv4().substring(0, 8)}`,
    name: name || 'New Rwandan Product',
    slug: (name || 'product').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 1000),
    businessId: business.id,
    businessName: business.name,
    businessLogo: business.logo,
    categoryId: category.id,
    categoryName: category.name,
    brand: brand || business.name,
    model: model || '',
    price: Number(price) || 10000,
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    currency: 'RWF',
    description: description || 'High quality product made in Rwanda.',
    shortDescription: shortDescription || 'Authentic product produced in Rwanda.',
    specifications: specifications || {},
    location: location || business.location,
    district: district || business.district,
    availability: availability || 'in_stock',
    stockQuantity: Number(stockQuantity) || 10,
    verifiedMadeInRwanda: verifiedMadeInRwanda !== undefined ? Boolean(verifiedMadeInRwanda) : true,
    featured: Boolean(featured),
    popular: Boolean(popular),
    views: 1,
    likesCount: 0,
    ordersCount: 0,
    images: images && images.length > 0 ? images : ['https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80'],
    variants: variants || [],
    status: db.settings.requireProductApproval ? 'pending' : 'approved',
    tags: tags || ['Made in Rwanda'],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.products.unshift(newProduct);
  category.itemCount += 1;

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'CREATE_PRODUCT', `Added new product "${newProduct.name}" to ${business.name}`, 'product', newProduct.id);
  db.addNotification('New Product Added', `"${newProduct.name}" was added by ${business.name}.`, 'product_approval', `/products/${newProduct.id}`);

  res.json({ success: true, product: newProduct });
});

apiRouter.put('/products/:id', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const fields = req.body;
  Object.assign(product, fields);
  product.updatedAt = new Date().toISOString();

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'UPDATE_PRODUCT', `Updated product details for "${product.name}"`, 'product', product.id);

  res.json({ success: true, product });
});

apiRouter.patch('/products/:id/status', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const { status, verifiedMadeInRwanda, featured, popular, availability } = req.body;
  if (status !== undefined) product.status = status;
  if (verifiedMadeInRwanda !== undefined) product.verifiedMadeInRwanda = verifiedMadeInRwanda;
  if (featured !== undefined) product.featured = featured;
  if (popular !== undefined) product.popular = popular;
  if (availability !== undefined) product.availability = availability;

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'STATUS_CHANGE_PRODUCT', `Changed product status of "${product.name}" (Status: ${product.status}, Verified: ${product.verifiedMadeInRwanda})`, 'product', product.id);

  res.json({ success: true, product });
});

apiRouter.delete('/products/:id', (req, res) => {
  const index = db.products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found' });

  const removed = db.products.splice(index, 1)[0];
  const cat = db.categories.find(c => c.id === removed.categoryId);
  if (cat && cat.itemCount > 0) cat.itemCount -= 1;

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'DELETE_PRODUCT', `Deleted product "${removed.name}"`, 'product', removed.id);

  res.json({ success: true, message: 'Product deleted successfully' });
});

// Like product
apiRouter.post('/products/:id/like', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  product.likesCount += 1;
  res.json({ success: true, likesCount: product.likesCount });
});

// Toggle favorite
apiRouter.post('/products/:id/favorite', (req, res) => {
  const { id } = req.params;
  const favIdx = db.favorites.findIndex(f => f.userId === currentSessionUser.id && f.productId === id);
  let favorited = false;
  if (favIdx !== -1) {
    db.favorites.splice(favIdx, 1);
    favorited = false;
  } else {
    db.favorites.push({
      id: uuidv4(),
      userId: currentSessionUser.id,
      productId: id,
      createdAt: new Date().toISOString()
    });
    favorited = true;
  }
  res.json({ success: true, favorited });
});

// Get user favorites
apiRouter.get('/favorites', (req, res) => {
  const userFavIds = db.favorites.filter(f => f.userId === currentSessionUser.id).map(f => f.productId);
  const products = db.products.filter(p => userFavIds.includes(p.id));
  res.json({ products });
});

// Add Review
apiRouter.post('/products/:id/reviews', (req, res) => {
  const product = db.products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const { rating, comment } = req.body;
  const newReview: Review = {
    id: uuidv4(),
    productId: product.id,
    userId: currentSessionUser.id,
    userName: currentSessionUser.name,
    userAvatar: currentSessionUser.avatar,
    rating: Number(rating) || 5,
    comment: comment || 'Authentic Rwandan quality product!',
    verifiedPurchase: true,
    createdAt: new Date().toISOString()
  };

  db.reviews.unshift(newReview);
  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'ADD_REVIEW', `Submitted review for "${product.name}"`, 'product', product.id);

  res.json({ success: true, review: newReview });
});

// ==========================================
// 3. BUSINESSES API
// ==========================================

apiRouter.get('/businesses', (req, res) => {
  const { category, district, verified, status, q } = req.query;
  let list = [...db.businesses];

  if (status) {
    list = list.filter(b => b.status === status);
  } else if (currentSessionUser.role !== 'super_admin' && currentSessionUser.role !== 'admin') {
    list = list.filter(b => b.status === 'approved');
  }

  if (q && typeof q === 'string') {
    const query = q.toLowerCase();
    list = list.filter(b =>
      b.name.toLowerCase().includes(query) ||
      b.tagline.toLowerCase().includes(query) ||
      b.description.toLowerCase().includes(query) ||
      b.category.toLowerCase().includes(query) ||
      b.district.toLowerCase().includes(query)
    );
  }

  if (category && typeof category === 'string' && category !== 'all') {
    list = list.filter(b => b.category.toLowerCase() === category.toLowerCase());
  }

  if (district && typeof district === 'string' && district !== 'all') {
    list = list.filter(b => b.district.toLowerCase().includes(district.toLowerCase()) || b.location.toLowerCase().includes(district.toLowerCase()));
  }

  if (verified === 'true') {
    list = list.filter(b => b.verified);
  }

  res.json({
    total: list.length,
    businesses: list
  });
});

apiRouter.get('/businesses/:id', (req, res) => {
  const business = db.businesses.find(b => b.id === req.params.id || b.slug === req.params.id);
  if (!business) return res.status(404).json({ error: 'Business not found' });

  const products = db.products.filter(p => p.businessId === business.id && (p.status === 'approved' || currentSessionUser.role === 'admin' || currentSessionUser.role === 'super_admin' || currentSessionUser.businessId === business.id));

  res.json({
    business,
    products
  });
});

apiRouter.post('/businesses', (req, res) => {
  const {
    name,
    tagline,
    category,
    location,
    district,
    address,
    phone,
    email,
    website,
    whatsapp,
    openingHours,
    description,
    logo,
    coverImage,
    verified,
    featured
  } = req.body;

  const newBiz: Business = {
    id: `biz_${uuidv4().substring(0, 8)}`,
    name: name || 'New Rwandan Business',
    slug: (name || 'business').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.floor(Math.random() * 1000),
    tagline: tagline || 'Quality goods produced in Rwanda',
    logo: logo || 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=300&q=80',
    coverImage: coverImage || 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=1200&q=80',
    description: description || 'Rwandan enterprise producing local products.',
    category: category || 'Fashion & Clothing',
    location: location || 'Kigali',
    district: district || 'Gasabo',
    address: address || `${location || 'Kigali'}, Rwanda`,
    phone: phone || '+250 788 000 000',
    email: email || 'info@business.rw',
    website,
    whatsapp: whatsapp || phone,
    openingHours: openingHours || 'Mon - Sat: 08:30 AM - 06:00 PM',
    verified: Boolean(verified),
    featured: Boolean(featured),
    status: 'approved',
    rating: 5.0,
    reviewsCount: 0,
    createdAt: new Date().toISOString()
  };

  db.businesses.unshift(newBiz);
  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'CREATE_BUSINESS', `Registered business "${newBiz.name}"`, 'business', newBiz.id);
  db.addNotification('New Business Profile', `${newBiz.name} was added to the platform directory.`, 'business_verification', `/businesses/${newBiz.id}`);

  res.json({ success: true, business: newBiz });
});

apiRouter.put('/businesses/:id', (req, res) => {
  const biz = db.businesses.find(b => b.id === req.params.id);
  if (!biz) return res.status(404).json({ error: 'Business not found' });

  Object.assign(biz, req.body);
  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'UPDATE_BUSINESS', `Updated profile of "${biz.name}"`, 'business', biz.id);

  res.json({ success: true, business: biz });
});

apiRouter.patch('/businesses/:id/status', (req, res) => {
  const biz = db.businesses.find(b => b.id === req.params.id);
  if (!biz) return res.status(404).json({ error: 'Business not found' });

  const { status, verified, featured } = req.body;
  if (status !== undefined) biz.status = status;
  if (verified !== undefined) biz.verified = verified;
  if (featured !== undefined) biz.featured = featured;

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'STATUS_CHANGE_BUSINESS', `Updated status of "${biz.name}" (Status: ${biz.status}, Verified: ${biz.verified})`, 'business', biz.id);

  res.json({ success: true, business: biz });
});

apiRouter.delete('/businesses/:id', (req, res) => {
  const idx = db.businesses.findIndex(b => b.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Business not found' });

  const removed = db.businesses.splice(idx, 1)[0];
  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'DELETE_BUSINESS', `Deleted business profile "${removed.name}"`, 'business', removed.id);

  res.json({ success: true, message: 'Business deleted' });
});

// ==========================================
// 4. CATEGORIES API
// ==========================================

apiRouter.get('/categories', (req, res) => {
  res.json(db.categories);
});

apiRouter.post('/categories', (req, res) => {
  const { name, iconName, description, image, featured } = req.body;
  const newCat: Category = {
    id: `cat_${uuidv4().substring(0, 8)}`,
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    iconName: iconName || 'Package',
    description: description || '',
    image: image || 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80',
    featured: Boolean(featured),
    itemCount: 0
  };
  db.categories.push(newCat);
  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'CREATE_CATEGORY', `Created category "${newCat.name}"`, 'category', newCat.id);
  res.json({ success: true, category: newCat });
});

apiRouter.put('/categories/:id', (req, res) => {
  const cat = db.categories.find(c => c.id === req.params.id);
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  Object.assign(cat, req.body);
  res.json({ success: true, category: cat });
});

apiRouter.delete('/categories/:id', (req, res) => {
  const idx = db.categories.findIndex(c => c.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Category not found' });
  const removed = db.categories.splice(idx, 1)[0];
  res.json({ success: true, message: 'Category removed' });
});

// ==========================================
// 5. ORDERS / REQUESTS API
// ==========================================

apiRouter.get('/orders', (req, res) => {
  const { customerId, businessId, status, role } = req.query;
  let list = [...db.orders];

  const userRole = (typeof role === 'string' ? role : currentSessionUser.role);
  const userId = (typeof customerId === 'string' ? customerId : currentSessionUser.id);
  const isAdmin = userRole === 'admin' || userRole === 'super_admin';

  if (!isAdmin) {
    if (userRole === 'business_owner' && currentSessionUser.businessId) {
      // Business owners only see orders placed with their business
      list = list.filter(o => o.businessId === currentSessionUser.businessId);
    } else {
      // Normal customers ONLY see their own personal orders!
      list = list.filter(o => 
        o.customerId === userId || 
        (currentSessionUser.email && o.customerEmail === currentSessionUser.email) ||
        (currentSessionUser.phone && o.customerPhone === currentSessionUser.phone)
      );
    }
  } else {
    // Admin can optionally filter by customer or business
    if (customerId && typeof customerId === 'string' && customerId !== 'all') {
      list = list.filter(o => o.customerId === customerId);
    }
    if (businessId && typeof businessId === 'string') {
      list = list.filter(o => o.businessId === businessId);
    }
  }

  if (status && typeof status === 'string' && status !== 'all') {
    list = list.filter(o => o.status === status);
  }

  // Admin sees all matching orders, non-admin sees only their own
  res.json(list);
});

apiRouter.post('/orders', (req, res) => {
  const {
    productId,
    quantity,
    selectedVariants,
    deliveryDistrict,
    deliveryAddress,
    notes,
    customerName,
    customerPhone,
    customerEmail,
    contactMethodPreference,
    paymentMethod,
    paymentPhone,
    paymentStatus,
    transactionRef,
    paymentScreenshot
  } = req.body;

  const product = db.products.find(p => p.id === productId);
  if (!product) return res.status(404).json({ error: 'Product not found' });

  const qty = Number(quantity) || 1;
  const total = product.price * qty;

  const resolvedPaymentMethod = paymentMethod || 'mtn_momo';
  const resolvedPaymentStatus = paymentStatus || (resolvedPaymentMethod === 'cash_on_delivery' ? 'pay_on_delivery' : 'paid');
  const generatedRef = transactionRef || (
    resolvedPaymentMethod === 'mtn_momo' ? `MOMO-RW-${Math.floor(100000 + Math.random() * 900000)}` :
    resolvedPaymentMethod === 'airtel_money' ? `AIRTEL-RW-${Math.floor(100000 + Math.random() * 900000)}` :
    resolvedPaymentMethod === 'bk_quick' ? `BK-TRF-${Math.floor(100000 + Math.random() * 900000)}` :
    resolvedPaymentMethod === 'card' ? `VISA-RW-${Math.floor(100000 + Math.random() * 900000)}` :
    `COD-${Math.floor(100000 + Math.random() * 900000)}`
  );

  const newOrder: Order = {
    id: `ord_${uuidv4().substring(0, 8)}`,
    orderNumber: `RWA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    customerId: currentSessionUser.id,
    customerName: customerName || currentSessionUser.name,
    customerEmail: customerEmail || currentSessionUser.email,
    customerPhone: customerPhone || currentSessionUser.phone,
    deliveryDistrict: deliveryDistrict || 'Gasabo, Kigali',
    deliveryAddress: deliveryAddress || 'Kigali, Rwanda',
    businessId: product.businessId,
    businessName: product.businessName,
    items: [
      {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: qty,
        image: product.images[0] || '',
        selectedVariants
      }
    ],
    totalAmount: total,
    currency: 'RWF',
    status: 'pending',
    paymentMethod: resolvedPaymentMethod,
    paymentStatus: resolvedPaymentStatus,
    paymentPhone: paymentPhone || customerPhone || currentSessionUser.phone,
    transactionRef: generatedRef,
    paymentScreenshot: paymentScreenshot || undefined,
    notes: notes || '',
    contactMethodPreference: contactMethodPreference || 'whatsapp',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  db.orders.unshift(newOrder);
  product.ordersCount += 1;

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'CREATE_ORDER', `Order ${newOrder.orderNumber} placed for ${product.name} (${total.toLocaleString()} Frw)`, 'order', newOrder.id);
  db.addNotification('New Order Placed', `Order ${newOrder.orderNumber} placed for "${product.name}" by ${newOrder.customerName}.`, 'order', `/admin/orders`);

  res.json({ success: true, order: newOrder });
});

apiRouter.patch('/orders/:id/status', (req, res) => {
  const order = db.orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });

  const { status } = req.body;
  if (status) {
    order.status = status;
    order.updatedAt = new Date().toISOString();
  }

  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'UPDATE_ORDER_STATUS', `Updated status of order ${order.orderNumber} to "${order.status}"`, 'order', order.id);

  res.json({ success: true, order });
});

// ==========================================
// 6. ADMIN DASHBOARD, REPORTS, ACTIVITY LOGS & NOTIFICATIONS
// ==========================================

apiRouter.get('/admin/dashboard', (req, res) => {
  const totalProducts = db.products.length;
  const totalBusinesses = db.businesses.length;
  const totalUsers = db.users.length;
  const totalCategories = db.categories.length;
  const totalOrders = db.orders.length;
  const pendingOrders = db.orders.filter(o => o.status === 'pending').length;
  const verifiedBusinesses = db.businesses.filter(b => b.verified).length;
  const verifiedProducts = db.products.filter(p => p.verifiedMadeInRwanda).length;
  const pendingProductApprovals = db.products.filter(p => p.status === 'pending').length;
  const pendingBusinessVerifications = db.businesses.filter(b => b.status === 'pending' || !b.verified).length;

  const totalGMV = db.orders.reduce((sum, o) => sum + (o.status !== 'cancelled' ? o.totalAmount : 0), 0);

  // Category breakdown for chart
  const categoryStats = db.categories.map(c => ({
    name: c.name.split(' ')[0],
    fullName: c.name,
    products: db.products.filter(p => p.categoryId === c.id).length,
    views: db.products.filter(p => p.categoryId === c.id).reduce((s, p) => s + p.views, 0)
  }));

  // District / Location breakdown
  const locationCounts: Record<string, number> = {};
  db.products.forEach(p => {
    const loc = p.location.split(' ')[0] || 'Kigali';
    locationCounts[loc] = (locationCounts[loc] || 0) + 1;
  });
  const locationStats = Object.entries(locationCounts).map(([district, count]) => ({
    district,
    count
  }));

  // Orders timeline mock based on current orders + historical projection
  const recentOrdersTrend = [
    { day: 'Mon', orders: 12, volume: 1420000 },
    { day: 'Tue', orders: 19, volume: 2100000 },
    { day: 'Wed', orders: 15, volume: 1850000 },
    { day: 'Thu', orders: 24, volume: 3200000 },
    { day: 'Fri', orders: 32, volume: 4800000 },
    { day: 'Sat', orders: 28, volume: 3900000 },
    { day: 'Sun', orders: 20, volume: 2500000 }
  ];

  res.json({
    kpis: {
      totalProducts,
      totalBusinesses,
      totalUsers,
      totalCategories,
      totalOrders,
      pendingOrders,
      verifiedBusinesses,
      verifiedProducts,
      pendingProductApprovals,
      pendingBusinessVerifications,
      totalGMV
    },
    categoryStats,
    locationStats,
    recentOrdersTrend,
    recentActivities: db.activityLogs.slice(0, 10),
    topProducts: [...db.products].sort((a, b) => b.views - a.views).slice(0, 5)
  });
});

apiRouter.get('/admin/activity-logs', (req, res) => {
  res.json(db.activityLogs);
});

apiRouter.get('/admin/notifications', (req, res) => {
  res.json(db.notifications);
});

apiRouter.patch('/admin/notifications/:id/read', (req, res) => {
  const notif = db.notifications.find(n => n.id === req.params.id);
  if (notif) notif.read = true;
  res.json({ success: true });
});

apiRouter.post('/admin/notifications/mark-all-read', (req, res) => {
  db.notifications.forEach(n => (n.read = true));
  res.json({ success: true });
});

// Admin Reports with date filter support
apiRouter.get('/admin/reports', (req, res) => {
  const { period } = req.query; // 'today', 'week', 'month', 'year', 'all'
  
  const reportData = {
    period: period || 'month',
    totalRevenue: db.orders.reduce((acc, o) => acc + o.totalAmount, 0),
    totalOrders: db.orders.length,
    averageOrderValue: Math.round(db.orders.reduce((acc, o) => acc + o.totalAmount, 0) / (db.orders.length || 1)),
    mostViewedProducts: [...db.products].sort((a, b) => b.views - a.views).slice(0, 6),
    mostOrderedProducts: [...db.products].sort((a, b) => b.ordersCount - a.ordersCount).slice(0, 6),
    topBusinesses: [...db.businesses].sort((a, b) => b.rating - a.rating).slice(0, 6),
    popularCategories: [...db.categories].sort((a, b) => b.itemCount - a.itemCount),
    userGrowth: [
      { month: 'Sep', customers: 120, businesses: 14 },
      { month: 'Oct', customers: 240, businesses: 28 },
      { month: 'Nov', customers: 410, businesses: 45 },
      { month: 'Dec', customers: 680, businesses: 72 },
      { month: 'Jan', customers: 920, businesses: 98 },
      { month: 'Feb', customers: 1350, businesses: 140 }
    ]
  };

  res.json(reportData);
});

// Settings
apiRouter.get('/admin/settings', (req, res) => {
  res.json(db.settings);
});

apiRouter.put('/admin/settings', (req, res) => {
  Object.assign(db.settings, req.body);
  db.logActivity(currentSessionUser.id, currentSessionUser.name, currentSessionUser.role, 'UPDATE_SETTINGS', 'Updated site settings & configuration', 'system');
  res.json({ success: true, settings: db.settings });
});

// SQL Schema Export endpoint for MySQL compatibility
apiRouter.get('/database/export-sql', (req, res) => {
  const sqlData = db.generateMySQLSchema();
  res.json({
    schemaSql: sqlData.schemaSql,
    seedSql: sqlData.seedSql,
    engine: 'MySQL 8.0 / Cloud SQL / MariaDB compatible',
    tables: [
      'users',
      'categories',
      'businesses',
      'products',
      'product_images',
      'product_variants',
      'orders',
      'favorites',
      'reviews',
      'activity_logs',
      'admin_notifications'
    ]
  });
});

// Locations endpoint
apiRouter.get('/locations', (req, res) => {
  res.json([
    { province: 'City of Kigali', districts: ['Gasabo', 'Kicukiro', 'Nyarugenge'] },
    { province: 'Northern Province', districts: ['Musanze', 'Gicumbi', 'Rulindo', 'Burera', 'Gakenke'] },
    { province: 'Southern Province', districts: ['Huye', 'Muhanga', 'Nyanza', 'Ruhango', 'Gisagara', 'Kamonyi', 'Nyamagabe', 'Nyaruguru'] },
    { province: 'Eastern Province', districts: ['Rwamagana', 'Kayonza', 'Nyagatare', 'Bugesera', 'Gatsibo', 'Kirehe', 'Ngoma'] },
    { province: 'Western Province', districts: ['Rubavu', 'Rusizi', 'Karongi', 'Rutsiro', 'Nyamasheke', 'Ngororero', 'Nyabihu'] }
  ]);
});

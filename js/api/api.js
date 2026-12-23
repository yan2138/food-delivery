const API_BASE = 'https://food-delivery.int.kreosoft.space/api';
const API_TIMEOUT_MS = 3000;

const DEMO_USERS_KEY = 'demoUsers';
const DEMO_ORDERS_KEY = 'demoOrders';
const DEMO_CURRENT_USER_KEY = 'demoCurrentUser';
const DEMO_ACCOUNT_EMAIL = 'demo@food.local';
const DEMO_ACCOUNT_PASSWORD = 'demo1234';
const DEMO_TOKEN_PREFIX = 'demo-';

let apiUnavailable = false;

function readLocalJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (error) {
    return fallback;
  }
}

function writeLocalJSON(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

async function hashPassword(password) {
  const value = String(password || '');
  try {
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(value);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((byte) => byte.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch (error) {
    // Fall through to the lightweight demo hash below.
  }

  let hash = 5381;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) + hash) ^ value.charCodeAt(i);
  }
  return 'fallback-' + (hash >>> 0).toString(16);
}

function findDemoUser(users, email) {
  const wanted = String(email || '').trim().toLowerCase();
  const key = Object.keys(users).find((candidate) => candidate.toLowerCase() === wanted);
  return key ? users[key] : null;
}

function publicUser(user) {
  const copy = { ...user };
  delete copy.passwordHash;
  return copy;
}

async function ensureDemoUsers() {
  let users = readLocalJSON(DEMO_USERS_KEY, {});
  if (!users || typeof users !== 'object' || Array.isArray(users)) {
    users = {};
  }

  if (!findDemoUser(users, DEMO_ACCOUNT_EMAIL)) {
    users[DEMO_ACCOUNT_EMAIL] = {
      fullName: 'Demo User',
      email: DEMO_ACCOUNT_EMAIL,
      phone: '+70000000000',
      gender: 'Not specified',
      address: 'Default Address',
      birthDate: '2000-01-01',
      passwordHash: await hashPassword(DEMO_ACCOUNT_PASSWORD)
    };
    writeLocalJSON(DEMO_USERS_KEY, users);
  }

  return users;
}

async function demoLogin(data) {
  const users = await ensureDemoUsers();
  const user = findDemoUser(users, data.email);
  if (!user) {
    throw new Error('Invalid email or password');
  }

  const passwordHash = await hashPassword(data.password);
  if (user.passwordHash !== passwordHash) {
    throw new Error('Invalid email or password');
  }

  writeLocalJSON(DEMO_CURRENT_USER_KEY, publicUser(user));
  return { token: DEMO_TOKEN_PREFIX + Date.now() };
}

async function demoRegister(data) {
  const users = await ensureDemoUsers();
  const email = String(data.email || '').trim().toLowerCase();

  if (findDemoUser(users, email)) {
    const error = new Error('HTTP error! status: 409');
    error.status = 409;
    throw error;
  }

  users[email] = {
    fullName: data.fullName || '',
    email,
    phone: data.phone || '',
    gender: '',
    address: '',
    birthDate: '',
    passwordHash: await hashPassword(data.password)
  };
  writeLocalJSON(DEMO_USERS_KEY, users);
  return { success: true };
}

function isDemoSession() {
  return Boolean(store.token && String(store.token).startsWith(DEMO_TOKEN_PREFIX));
}

function getDemoCurrentUser() {
  return readLocalJSON(DEMO_CURRENT_USER_KEY, null);
}

function getLocalOrders() {
  const orders = readLocalJSON(DEMO_ORDERS_KEY, []);
  return Array.isArray(orders) ? orders : [];
}

function saveLocalOrder(order) {
  const orders = getLocalOrders();
  orders.unshift(order);
  writeLocalJSON(DEMO_ORDERS_KEY, orders.slice(0, 100));
  return order;
}

function shouldFallback(error) {
  return Boolean(error) && (error.isNetwork || (typeof error.status === 'number' && error.status >= 500));
}

async function request(url, options = {}) {
  if (apiUnavailable) {
    const error = new Error('API unavailable');
    error.isNetwork = true;
    throw error;
  }

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers
  };

  if (store.token && !isDemoSession()) {
    headers['Authorization'] = `Bearer ${store.token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  let response;

  try {
    response = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
      signal: controller.signal
    });
  } catch (error) {
    error.isNetwork = true;
    apiUnavailable = true;
    throw error;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    const error = new Error(`HTTP error! status: ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

const api = {
  async login(data) {
    const email = String(data.email || '').trim().toLowerCase();
    if (email === DEMO_ACCOUNT_EMAIL) {
      return demoLogin(data);
    }
    if (apiUnavailable) {
      return demoLogin(data);
    }

    try {
      return await request('/account/login', { method: 'POST', body: JSON.stringify(data) });
    } catch (error) {
      if (shouldFallback(error)) {
        return demoLogin(data);
      }
      throw error;
    }
  },

  async register(data) {
    if (apiUnavailable) {
      return demoRegister(data);
    }

    try {
      return await request('/account/register', { method: 'POST', body: JSON.stringify(data) });
    } catch (error) {
      if (shouldFallback(error)) {
        return demoRegister(data);
      }
      throw error;
    }
  },

  getUserInfo() {
    return api.getProfile();
  },

  async getProfile() {
    if (isDemoSession() || apiUnavailable) {
      const user = getDemoCurrentUser();
      if (user) {
        return user;
      }
      if (isDemoSession()) {
        throw new Error('Demo session has no profile');
      }
    }

    try {
      return await request('/account/profile');
    } catch (error) {
      if (shouldFallback(error)) {
        const user = getDemoCurrentUser();
        if (user) {
          return user;
        }
      }
      throw error;
    }
  },

  updateProfile(data) {
    return request('/account/profile', { method: 'PUT', body: JSON.stringify(data) });
  },

  getDishes(params) {
    const query = new URLSearchParams(params).toString();
    return request(`/dishes?${query}`);
  },

  getDishDetail(id) {
    return request(`/dishes/${id}`);
  },

  rateDish(id, rating) {
    return request(`/dishes/${id}/rate`, { method: 'POST', body: JSON.stringify({ rating }) });
  },

  getCart() {
    return request('/cart');
  },

  addToCart(dishId, amount = 1) {
    return request('/cart/dish', {
      method: 'POST',
      body: JSON.stringify({ dishId, amount })
    });
  },

  removeFromCart(dishId) {
    return request(`/cart/dish/${dishId}`, { method: 'DELETE' });
  },

  async getOrders() {
    const localOrders = getLocalOrders();
    if (isDemoSession() || apiUnavailable) {
      return localOrders;
    }

    try {
      const remoteOrders = await request('/order');
      const remoteList = Array.isArray(remoteOrders) ? remoteOrders : [];
      return [...localOrders, ...remoteList];
    } catch (error) {
      if (shouldFallback(error)) {
        return localOrders;
      }
      throw error;
    }
  },

  createOrder(data) {
    return request('/order', { method: 'POST', body: JSON.stringify(data) });
  },

  createLocalOrder(order) {
    return saveLocalOrder(order);
  },

  confirmOrder(id) {
    return request(`/order/${id}/status`, { method: 'POST' });
  }
};

window.api = api;

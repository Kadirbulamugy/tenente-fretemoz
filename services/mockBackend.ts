
import { User, UserRole, SubscriptionStatus } from '../types';
import { v4 as uuidv4 } from 'uuid';

const DB_KEY = 'fretemoz_users_db_v1';

// Initial Seed Data (Only used if DB is empty)
const INITIAL_ADMIN: User = { 
  id: 'admin1', 
  name: 'Admin', 
  email: 'admin@fretemoz.mz',
  password: '1234', 
  role: UserRole.ADMIN, 
  subscriptionStatus: SubscriptionStatus.ACTIVE, 
  joinedAt: Date.now() 
};

// --- Helpers ---
const getDb = (): User[] => {
  const data = localStorage.getItem(DB_KEY);
  if (!data) {
    const initial = [INITIAL_ADMIN];
    localStorage.setItem(DB_KEY, JSON.stringify(initial));
    return initial;
  }
  return JSON.parse(data);
};

const saveDb = (users: User[]) => {
  localStorage.setItem(DB_KEY, JSON.stringify(users));
};

// Check for expiration helper
const checkAndExpireUser = (user: User): boolean => {
  if (user.subscriptionStatus === SubscriptionStatus.ACTIVE && user.subscriptionExpiry) {
    const now = new Date();
    const expiry = new Date(user.subscriptionExpiry);
    
    if (now > expiry) {
      user.subscriptionStatus = SubscriptionStatus.EXPIRED;
      return true; // Was modified
    }
  }
  return false;
};

// --- API Endpoints (Simulated) ---

export const mockBackend = {
  /**
   * Endpoint: GET /users
   * Returns all users (for Admin)
   */
  getUsers: async (): Promise<User[]> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // Check expiry for all users when admin loads list to ensure data is fresh
    const users = getDb();
    let hasChanges = false;
    users.forEach(u => {
      if (checkAndExpireUser(u)) hasChanges = true;
    });
    if (hasChanges) saveDb(users);

    return users;
  },

  /**
   * Endpoint: POST /auth/login
   * Authenticates user
   */
  login: async (name: string, password: string): Promise<{ user: User | null, error?: string }> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    let users = getDb();
    
    // Check for Admin (case insensitive)
    if (name.toLowerCase() === 'admin') {
      const admin = users.find(u => u.role === UserRole.ADMIN);
      if (admin && admin.password === password) return { user: admin };
      return { user: null, error: 'Credenciais de administrador inválidas.' };
    }

    const userIndex = users.findIndex(u => u.name.toLowerCase() === name.toLowerCase());

    if (userIndex === -1) {
      return { user: null, error: 'Usuário não encontrado.' };
    }

    const user = users[userIndex];

    if (user.password !== password) {
      return { user: null, error: 'Senha incorreta.' };
    }

    // Check Expiration on Login
    if (checkAndExpireUser(user)) {
       users[userIndex] = user; // Update the user in the array
       saveDb(users);
    }

    return { user };
  },

  /**
   * Endpoint: POST /auth/register
   * Registers a new user
   */
  register: async (name: string, email: string, password: string, role: UserRole): Promise<{ user: User | null, error?: string }> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getDb();

    if (users.find(u => u.name.toLowerCase() === name.toLowerCase())) {
        return { user: null, error: 'Este nome de usuário já existe.' };
    }

    if (password.length < 4) {
        return { user: null, error: 'A senha deve ter pelo menos 4 caracteres.' };
    }
    
    const newUser: User = {
      id: uuidv4(),
      name: name,
      email: email,
      password: password,
      role: role,
      subscriptionStatus: SubscriptionStatus.NONE,
      joinedAt: Date.now()
    };
    
    users.push(newUser);
    saveDb(users);
    return { user: newUser };
  },

  /**
   * Endpoint: POST /payment/confirm
   * Updates user to PENDING with phone number
   */
  submitPayment: async (userId: string, phoneNumber: string): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const users = getDb();
    const index = users.findIndex(u => u.id === userId);
    
    if (index !== -1) {
      users[index].subscriptionStatus = SubscriptionStatus.PENDING;
      users[index].phoneNumber = phoneNumber;
      saveDb(users);
      return users[index];
    }
    throw new Error('User not found');
  },

  /**
   * Endpoint: PUT /admin/users/:id/status
   * Admin updates user status
   */
  updateUserStatus: async (userId: string, status: SubscriptionStatus): Promise<User[]> => {
    const users = getDb();
    const index = users.findIndex(u => u.id === userId);
    
    if (index !== -1) {
      users[index].subscriptionStatus = status;
      
      // If Activating, set expiry date to 30 days from now
      if (status === SubscriptionStatus.ACTIVE) {
        const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
        users[index].subscriptionExpiry = new Date(Date.now() + thirtyDaysInMs);
      } else {
        // If rejecting or resetting, maybe clear expiry? 
        // Keeping it or clearing it doesn't matter much if status isn't ACTIVE.
      }

      saveDb(users);
    }
    return users; // Return updated list
  },

  /**
   * Endpoint: GET /payment/status/:userId
   * Checks the current status of a user's subscription.
   */
  checkPaymentStatus: async (userId: string): Promise<SubscriptionStatus> => {
    const users = getDb();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
        const user = users[index];
        if (checkAndExpireUser(user)) {
            saveDb(users);
            return SubscriptionStatus.EXPIRED;
        }
        return user.subscriptionStatus;
    }
    return SubscriptionStatus.NONE;
  }
};
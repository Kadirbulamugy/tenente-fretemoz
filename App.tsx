
import React, { useState, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { User, UserRole, Listing, ListingType, SubscriptionStatus } from './types';
import { Header } from './components/Header';
import { SubscriptionGate } from './components/SubscriptionGate';
import { ListingCard } from './components/ListingCard';
import { CreateListingModal } from './components/CreateListingModal';
import { AdminPanel } from './components/AdminPanel';
import { Plus, Filter, Search, Lock, AlertCircle, Mail, User as UserIcon, Truck } from 'lucide-react';
import { mockBackend } from './services/mockBackend';

// Mock Initial Listings (These can remain static or also move to DB, keeping static for now as requested focus was on User/Payment)
const MOCK_LISTINGS: Listing[] = [
  {
    id: '1',
    userId: 'u2',
    userName: 'Transportes Mahota',
    type: ListingType.TRUCK,
    title: 'Freightliner Disponível para Centro',
    origin: 'Maputo',
    destination: 'Beira / Chimoio',
    description: 'Camião cavalo mecânico com contentor de 40 pés. Motorista experiente.',
    specifications: '40 Pés, 30T',
    dateAvailable: '2023-11-15',
    createdAt: Date.now() - 100000,
    priceEstimate: '45000'
  },
  {
    id: '2',
    userId: 'u3',
    userName: 'Construções do Norte',
    type: ListingType.CARGO,
    title: 'Transporte de Material de Construção',
    origin: 'Nampula',
    destination: 'Pemba',
    description: 'Necessito de transportar 15 toneladas de cimento e ferro.',
    specifications: '15 Toneladas',
    dateAvailable: '2023-11-20',
    createdAt: Date.now() - 200000
  },
   {
    id: '3',
    userId: 'u4',
    userName: 'Logística Tete',
    type: ListingType.TRUCK,
    title: 'Camião Basculante',
    origin: 'Tete',
    destination: 'Qualquer',
    description: 'Disponível para transporte de minério ou areia na província.',
    specifications: 'Basculante 20m3',
    dateAvailable: '2023-11-18',
    createdAt: Date.now() - 50000
  }
];

function App() {
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Listings State
  const [listings, setListings] = useState<Listing[]>(MOCK_LISTINGS);
  const [activeTab, setActiveTab] = useState<'ALL' | ListingType>('ALL');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Login/Register State
  const [isRegistering, setIsRegistering] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authRole, setAuthRole] = useState<UserRole>(UserRole.CARGO_OWNER);
  const [authError, setAuthError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Initialize Data from "Backend"
  useEffect(() => {
    const fetchUsers = async () => {
      const users = await mockBackend.getUsers();
      setAllUsers(users);
    };
    fetchUsers();
  }, []);

  const resetAuthForm = () => {
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthRole(UserRole.CARGO_OWNER);
    setAuthError('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoading(true);

    if (!authName || !authPassword) {
      setAuthError('Por favor, preencha todos os campos.');
      setIsLoading(false);
      return;
    }

    try {
      const result = await mockBackend.login(authName, authPassword);
      
      if (result.error) {
        setAuthError(result.error);
      } else if (result.user) {
        setCurrentUser(result.user);
        // Refresh users list
        const users = await mockBackend.getUsers();
        setAllUsers(users);
      }
    } catch (err) {
      setAuthError('Erro ao conectar ao servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsLoading(true);

    if (!authName || !authPassword || !authEmail) {
        setAuthError('Por favor, preencha todos os campos.');
        setIsLoading(false);
        return;
    }

    try {
        const result = await mockBackend.register(authName, authEmail, authPassword, authRole);

        if (result.error) {
            setAuthError(result.error);
        } else if (result.user) {
            setCurrentUser(result.user);
            // Refresh users list
            const users = await mockBackend.getUsers();
            setAllUsers(users);
        }
    } catch (err) {
        setAuthError('Erro ao conectar ao servidor.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    resetAuthForm();
  };

  const handlePaymentSent = async (phoneNumber: string) => {
    if (currentUser) {
      // Call Backend to submit payment
      const updatedUser = await mockBackend.submitPayment(currentUser.id, phoneNumber);
      
      // Update local state
      setCurrentUser(updatedUser);
      
      // Update admin view data
      const users = await mockBackend.getUsers();
      setAllUsers(users);
    }
  };

  const handleCreateListing = (data: Partial<Listing>) => {
    if (!currentUser) return;
    
    const newListing: Listing = {
      id: uuidv4(),
      userId: currentUser.id,
      userName: currentUser.name,
      type: data.type as ListingType,
      title: data.title!,
      origin: data.origin!,
      destination: data.destination!,
      description: data.description!,
      specifications: data.specifications!,
      dateAvailable: data.dateAvailable!,
      priceEstimate: data.priceEstimate,
      createdAt: Date.now()
    };

    setListings([newListing, ...listings]);
    setIsModalOpen(false);
  };

  // Admin Actions
  const handleAdminAction = async (userId: string, status: SubscriptionStatus) => {
    const updatedUsers = await mockBackend.updateUserStatus(userId, status);
    setAllUsers(updatedUsers);
    
    // If Admin modifies themselves (edge case), update current user
    if (currentUser?.id === userId) {
      const me = updatedUsers.find(u => u.id === userId);
      if (me) setCurrentUser(me);
    }
  };

  const approveUser = (userId: string) => handleAdminAction(userId, SubscriptionStatus.ACTIVE);
  const rejectUser = (userId: string) => handleAdminAction(userId, SubscriptionStatus.REJECTED);
  // Re-use reject logic for blocking/revoking access
  const revokeUser = (userId: string) => handleAdminAction(userId, SubscriptionStatus.REJECTED); 


  const filteredListings = listings.filter(item => {
    const matchesTab = activeTab === 'ALL' || item.type === activeTab;
    const matchesSearch = 
      item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.origin.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.destination.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesTab && matchesSearch;
  });

  // ----------------------------------------------------------------------
  // Auth Screen (Login / Register)
  // ----------------------------------------------------------------------
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
           <div className="flex justify-center text-brand-600 mb-4">
             <Truck className="h-16 w-16" />
           </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            {isRegistering ? 'Criar Nova Conta' : 'Entrar no Tenente-FreteMoz'}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            A maior rede de transporte de Moçambique
          </p>
        </div>

        <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
            {isRegistering ? (
                // REGISTER FORM
                <form className="space-y-6" onSubmit={handleRegister}>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                            Nome da Empresa ou Usuário
                        </label>
                        <div className="mt-1 relative">
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <UserIcon className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                placeholder="Digite seu nome"
                                value={authName}
                                onChange={(e) => setAuthName(e.target.value)}
                                className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                            Email
                        </label>
                        <div className="mt-1 relative">
                             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                required
                                placeholder="exemplo@email.com"
                                value={authEmail}
                                onChange={(e) => setAuthEmail(e.target.value)}
                                className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                            Senha
                        </label>
                        <div className="mt-1 relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="Crie sua senha"
                                value={authPassword}
                                onChange={(e) => setAuthPassword(e.target.value)}
                                className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Eu sou principalmente:</label>
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                type="button"
                                onClick={() => setAuthRole(UserRole.CARGO_OWNER)}
                                className={`flex justify-center py-2 px-4 border rounded-md shadow-sm text-sm font-medium ${authRole === UserRole.CARGO_OWNER ? 'bg-brand-50 border-brand-500 text-brand-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                            >
                                Dono de Carga
                            </button>
                            <button
                                type="button"
                                onClick={() => setAuthRole(UserRole.TRANSPORTER)}
                                className={`flex justify-center py-2 px-4 border rounded-md shadow-sm text-sm font-medium ${authRole === UserRole.TRANSPORTER ? 'bg-brand-50 border-brand-500 text-brand-700' : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'}`}
                            >
                                Transportador
                            </button>
                        </div>
                    </div>

                    {authError && (
                        <div className="rounded-md bg-red-50 p-4">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <AlertCircle className="h-5 w-5 text-red-400" aria-hidden="true" />
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-medium text-red-800">{authError}</h3>
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50"
                        >
                            {isLoading ? 'A registar...' : 'Registar Conta'}
                        </button>
                    </div>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500">Já tem uma conta?</span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <button
                                type="button"
                                onClick={() => { setIsRegistering(false); resetAuthForm(); }}
                                className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
                            >
                                Entrar
                            </button>
                        </div>
                    </div>
                </form>
            ) : (
                // LOGIN FORM
                <form className="space-y-6" onSubmit={handleLogin}>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                            Nome da Empresa ou Usuário
                        </label>
                        <div className="mt-1">
                            <input
                                id="name"
                                name="name"
                                type="text"
                                required
                                placeholder="Digite seu nome"
                                value={authName}
                                onChange={(e) => setAuthName(e.target.value)}
                                className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Senha
                            </label>
                            <button
                                type="button"
                                onClick={() => alert("Por favor, contacte o administrador para redefinir sua senha: admin@fretemoz.mz")}
                                className="text-xs font-medium text-brand-600 hover:text-brand-500"
                            >
                                Esqueceu a senha?
                            </button>
                        </div>
                        <div className="mt-1 relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Lock className="h-4 w-4 text-gray-400" />
                            </div>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                placeholder="Sua senha secreta"
                                value={authPassword}
                                onChange={(e) => setAuthPassword(e.target.value)}
                                className="appearance-none block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
                            />
                        </div>
                    </div>

                    {authError && (
                        <div className="rounded-md bg-red-50 p-4">
                            <div className="flex">
                                <div className="flex-shrink-0">
                                    <AlertCircle className="h-5 w-5 text-red-400" aria-hidden="true" />
                                </div>
                                <div className="ml-3">
                                    <h3 className="text-sm font-medium text-red-800">{authError}</h3>
                                </div>
                            </div>
                        </div>
                    )}

                    <div>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50"
                        >
                            {isLoading ? 'A processar...' : 'Entrar'}
                        </button>
                    </div>

                    <div className="mt-6">
                        <div className="relative">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-300" />
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-2 bg-white text-gray-500">Não tem conta?</span>
                            </div>
                        </div>

                        <div className="mt-6">
                            <button
                                type="button"
                                onClick={() => { setIsRegistering(true); resetAuthForm(); }}
                                className="w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-brand-600 hover:bg-gray-50"
                            >
                                Registar Conta
                            </button>
                        </div>
                    </div>
                </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------------
  // Admin Dashboard
  // ----------------------------------------------------------------------
  if (currentUser.role === UserRole.ADMIN) {
      return (
          <div className="min-h-screen bg-gray-50 pb-20">
              <Header user={currentUser} onLogout={handleLogout} />
              <AdminPanel 
                users={allUsers} 
                onApprove={approveUser} 
                onReject={rejectUser} 
              />
          </div>
      );
  }

  // ----------------------------------------------------------------------
  // Regular User App (With Subscription Gate)
  // ----------------------------------------------------------------------
  const isSubscribed = currentUser.subscriptionStatus === SubscriptionStatus.ACTIVE;

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header user={currentUser} onLogout={handleLogout} />

      {!isSubscribed && (
        <SubscriptionGate 
            userName={currentUser.name} 
            status={currentUser.subscriptionStatus}
            onPaymentSent={handlePaymentSent} 
            onLogout={handleLogout}
        />
      )}

      <main className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 ${!isSubscribed ? 'blur-sm pointer-events-none overflow-hidden h-screen fixed w-full' : ''}`}>
        
        {/* Actions Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Pesquisar por origem, destino..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-brand-500 focus:border-brand-500 sm:text-sm"
            />
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-brand-600 text-white px-6 py-2.5 rounded-lg hover:bg-brand-700 transition-colors shadow-md"
          >
            <Plus className="h-5 w-5" />
            <span className="font-medium">Novo Anúncio</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-200/50 p-1 rounded-xl mb-6 max-w-md mx-auto md:mx-0">
          <button
            onClick={() => setActiveTab('ALL')}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === 'ALL' ? 'bg-white text-gray-900 shadow' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setActiveTab(ListingType.CARGO)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === ListingType.CARGO ? 'bg-white text-orange-600 shadow' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Cargas
          </button>
          <button
            onClick={() => setActiveTab(ListingType.TRUCK)}
            className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
              activeTab === ListingType.TRUCK ? 'bg-white text-brand-600 shadow' : 'text-gray-500 hover:text-gray-900'
            }`}
          >
            Camiões
          </button>
        </div>

        {/* Grid */}
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map(listing => (
              <ListingCard 
                key={listing.id} 
                listing={listing} 
                allListings={listings}
                isOwnListing={listing.userId === currentUser.id}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="mx-auto h-12 w-12 text-gray-400 mb-4">
                <Filter className="h-full w-full opacity-50" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Nenhum resultado encontrado</h3>
            <p className="mt-1 text-gray-500">Tente ajustar seus filtros ou crie um novo anúncio.</p>
          </div>
        )}
      </main>

      {isModalOpen && (
        <CreateListingModal 
          onClose={() => setIsModalOpen(false)} 
          onSubmit={handleCreateListing}
          userRole={currentUser.role}
        />
      )}
    </div>
  );
}

export default App;

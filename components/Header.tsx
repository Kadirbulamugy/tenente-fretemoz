
import React from 'react';
import { Truck, LogOut, User as UserIcon, Shield } from 'lucide-react';
import { User, UserRole, SubscriptionStatus } from '../types';

interface HeaderProps {
  user: User | null;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ user, onLogout }) => {
  const isAdmin = user?.role === UserRole.ADMIN;
  const isSubscribed = user?.subscriptionStatus === SubscriptionStatus.ACTIVE;

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <div className="flex-shrink-0 flex items-center gap-2 text-brand-600">
              <Truck className="h-8 w-8" />
              <span className="font-bold text-xl tracking-tight">Tenente-FreteMoz</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <div className="hidden md:flex flex-col items-end mr-2">
                  <span className="text-sm font-medium text-gray-900">{user.name}</span>
                  <div className="flex items-center gap-1">
                      {isAdmin ? (
                          <span className="text-xs font-bold text-purple-600 flex items-center gap-1">
                             <Shield className="h-3 w-3" />
                             Administrador
                          </span>
                      ) : (
                        <span className={`text-xs ${isSubscribed ? 'text-green-600 font-medium' : 'text-gray-500'}`}>
                            {isSubscribed ? 'Assinante Ativo' : 'Conta Gratuita'}
                        </span>
                      )}
                  </div>
                </div>
                <button
                  onClick={onLogout}
                  className="p-2 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                  title="Sair"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <div className="text-sm text-gray-500">Bem-vindo</div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

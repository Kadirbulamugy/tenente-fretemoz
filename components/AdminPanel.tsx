
import React from 'react';
import { User, UserRole, SubscriptionStatus } from '../types';
import { CheckCircle, XCircle, Clock, ShieldCheck, User as UserIcon, Lock, Smartphone } from 'lucide-react';

interface AdminPanelProps {
  users: User[];
  onApprove: (userId: string) => void;
  onReject: (userId: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ users, onApprove, onReject }) => {
  const pendingUsers = users.filter(u => u.subscriptionStatus === SubscriptionStatus.PENDING);
  const activeUsers = users.filter(u => u.subscriptionStatus === SubscriptionStatus.ACTIVE && u.role !== UserRole.ADMIN);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8 flex items-center gap-3">
        <div className="p-3 bg-brand-100 rounded-lg text-brand-700">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Painel Administrativo</h1>
          <p className="text-gray-500">Gestão de pagamentos e aprovações de acesso</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Requests Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-yellow-50">
              <h2 className="font-bold text-yellow-800 flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Solicitações Pendentes ({pendingUsers.length})
              </h2>
            </div>
            
            {pendingUsers.length === 0 ? (
              <div className="p-8 text-center text-gray-400">
                <CheckCircle className="h-12 w-12 mx-auto mb-2 opacity-20" />
                <p>Todas as solicitações foram processadas.</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {pendingUsers.map(user => (
                  <div key={user.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-gray-900 text-lg">{user.name}</span>
                        <span className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600 font-medium">
                          {user.role === UserRole.CARGO_OWNER ? 'Dono de Carga' : 'Transportador'}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500">
                         Solicitado em: {new Date(user.joinedAt).toLocaleDateString('pt-MZ')} às {new Date(user.joinedAt).toLocaleTimeString('pt-MZ')}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        Pagamento via M-Pesa (100 MT)
                        <br/>
                        <span className="font-bold text-gray-800 flex items-center gap-1 mt-1">
                           <Smartphone className="h-3 w-3" />
                           {user.phoneNumber || 'Tel não informado'}
                        </span>
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                      <button
                        onClick={() => onReject(user.id)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-4 py-2 border border-red-200 text-red-600 rounded-lg hover:bg-red-50 font-medium transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Rejeitar
                      </button>
                      <button
                        onClick={() => onApprove(user.id)}
                        className="flex-1 sm:flex-none flex items-center justify-center gap-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-sm font-medium transition-colors"
                      >
                        <CheckCircle className="h-4 w-4" />
                        Aprovar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Stats & User Management Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <h3 className="font-bold text-gray-900 mb-4">Resumo da Plataforma</h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Usuários Ativos</span>
                <span className="font-bold text-brand-600 text-xl">{users.filter(u => u.subscriptionStatus === SubscriptionStatus.ACTIVE).length}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Pendentes</span>
                <span className="font-bold text-yellow-600 text-xl">{pendingUsers.length}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <span className="text-gray-600">Total Registados</span>
                <span className="font-bold text-gray-900 text-xl">{users.length}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5">
            <h3 className="font-bold text-gray-900 mb-4">Gestão de Usuários ({activeUsers.length})</h3>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1">
              {activeUsers.map(u => (
                <div key={u.id} className="flex items-center justify-between text-sm group">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold shrink-0">
                        {u.name.charAt(0)}
                    </div>
                    <div className="overflow-hidden">
                        <p className="font-medium text-gray-900 truncate max-w-[120px]" title={u.name}>{u.name}</p>
                        <p className="text-xs text-gray-500">{u.phoneNumber || 'Sem Tel'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => onReject(u.id)}
                    title="Revogar Acesso"
                    className="text-gray-400 hover:text-red-600 p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Lock className="h-4 w-4" />
                  </button>
                </div>
              ))}
              {activeUsers.length === 0 && (
                <p className="text-sm text-gray-400">Nenhum usuário ativo além do admin.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
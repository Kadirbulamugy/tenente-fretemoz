
import React, { useState } from 'react';
import { CreditCard, CheckCircle, Lock, Clock, Smartphone, AlertTriangle } from 'lucide-react';
import { SubscriptionStatus } from '../types';

interface SubscriptionGateProps {
  status: SubscriptionStatus;
  onPaymentSent: (phoneNumber: string) => void;
  userName: string;
  onLogout: () => void;
}

export const SubscriptionGate: React.FC<SubscriptionGateProps> = ({ status, onPaymentSent, userName, onLogout }) => {
  const [processing, setProcessing] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');

  const handlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if(!phoneNumber) return;
    
    setProcessing(true);
    // Simulate payment processing time
    setTimeout(() => {
      onPaymentSent(phoneNumber);
      setProcessing(false);
    }, 2000);
  };

  if (status === SubscriptionStatus.PENDING) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden animate-fadeIn">
          <div className="p-8 text-center">
            <div className="mx-auto h-20 w-20 bg-yellow-100 rounded-full flex items-center justify-center mb-6">
              <Clock className="h-10 w-10 text-yellow-600 animate-pulse" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Pagamento em Análise</h2>
            <p className="text-gray-600 mb-6">
              Obrigado, {userName}. Recebemos sua solicitação de pagamento.
              <br/><br/>
              <span className="font-medium text-gray-900">Nossa equipe administrativa está verificando a transação.</span>
            </p>
            <div className="bg-gray-50 rounded-lg p-4 text-sm text-gray-500 mb-6">
              Seu acesso será liberado assim que o pagamento de 100 MT for confirmado manualmente pelo administrador.
            </div>
            <button 
              onClick={onLogout}
              className="text-gray-500 font-medium hover:text-gray-700 hover:underline"
            >
              Voltar para Login
            </button>
          </div>
          <div className="bg-gray-50 p-4 text-center text-xs text-gray-400 border-t border-gray-100">
             ID da Transação: {Math.random().toString(36).substr(2, 9).toUpperCase()}
          </div>
        </div>
      </div>
    );
  }

  if (status === SubscriptionStatus.REJECTED) {
      return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
           <div className="p-8 text-center">
            <div className="mx-auto h-16 w-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-red-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Acesso Negado</h2>
            <p className="text-gray-600 mb-6">
              Infelizmente seu pagamento não foi confirmado pelo administrador.
            </p>
            <div className="flex gap-4">
              <button 
                  onClick={onLogout}
                  className="flex-1 py-3 px-4 rounded-xl font-medium border border-gray-200 text-gray-600 hover:bg-gray-50"
              >
                Sair
              </button>
              <button 
                  onClick={() => window.location.reload()}
                  className="flex-1 py-3 px-4 rounded-xl font-bold bg-brand-600 text-white hover:bg-brand-700"
              >
                Tentar Novamente
              </button>
            </div>
          </div>
        </div>
      </div>
      );
  }

  const isExpired = status === SubscriptionStatus.EXPIRED;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full overflow-hidden">
        <div className={`${isExpired ? 'bg-orange-500' : 'bg-brand-600'} p-6 text-white text-center`}>
          {isExpired ? (
             <AlertTriangle className="h-12 w-12 mx-auto mb-3 opacity-90" />
          ) : (
             <Lock className="h-12 w-12 mx-auto mb-3 opacity-90" />
          )}
          
          <h2 className="text-2xl font-bold">
            {isExpired ? 'Sua Assinatura Expirou' : 'Assinatura Necessária'}
          </h2>
          <p className={`${isExpired ? 'text-orange-50' : 'text-brand-100'} mt-1`}>
            {isExpired 
              ? `Olá, ${userName}. Seu plano de 30 dias chegou ao fim.` 
              : `Olá, ${userName}. Para visualizar contactos e detalhes, assine o plano mensal.`
            }
          </p>
        </div>
        
        <div className="p-8">
          <div className="text-center mb-8">
            <span className="text-5xl font-extrabold text-gray-900">100</span>
            <span className="text-xl text-gray-500 font-medium ml-1">MT / mês</span>
          </div>

          <ul className="space-y-3 mb-6">
            <li className="flex items-center gap-3 text-gray-700">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              <span>{isExpired ? 'Renovar acesso ilimitado' : 'Acesso ilimitado a cargas e camiões'}</span>
            </li>
            <li className="flex items-center gap-3 text-gray-700">
              <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
              <span>Publicações prioritárias</span>
            </li>
          </ul>

          <form onSubmit={handlePayment} className="space-y-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Número M-Pesa / E-Mola</label>
                <div className="relative">
                    <Smartphone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input 
                        required
                        type="tel"
                        placeholder="84/85 123 4567"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-brand-500 outline-none"
                    />
                </div>
            </div>

            <button
                type="submit"
                disabled={processing}
                className={`w-full py-4 px-6 rounded-xl font-bold text-lg flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
                processing 
                    ? 'bg-gray-100 text-gray-400 cursor-not-allowed' 
                    : `${isExpired ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/30' : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/30'} text-white shadow-lg`
                }`}
            >
                {processing ? (
                <>
                    <div className="w-5 h-5 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                    Processando...
                </>
                ) : (
                <>
                    <CreditCard className="h-5 w-5" />
                    {isExpired ? 'Renovar Agora' : 'Pagar Agora'}
                </>
                )}
            </button>
          </form>
          
          <div className="mt-4 flex justify-center">
            <button onClick={onLogout} className="text-xs text-gray-400 hover:text-gray-600">
                Sair da conta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState } from 'react';
import { ListingType, UserRole } from '../types';
import { X, Sparkles, Truck, Box, MapPin, Calendar, Scale, Banknote } from 'lucide-react';
import { enhanceDescription } from '../services/geminiService';

interface CreateListingModalProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
  userRole: UserRole;
}

export const CreateListingModal: React.FC<CreateListingModalProps> = ({ onClose, onSubmit, userRole }) => {
  // Initialize type based on user role, default to CARGO if not specified or matching
  const [type, setType] = useState<ListingType>(
    userRole === UserRole.TRANSPORTER ? ListingType.TRUCK : ListingType.CARGO
  );

  const [title, setTitle] = useState('');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [description, setDescription] = useState('');
  const [specifications, setSpecifications] = useState('');
  const [dateAvailable, setDateAvailable] = useState('');
  const [priceEstimate, setPriceEstimate] = useState('');
  
  const [isEnhancing, setIsEnhancing] = useState(false);

  const handleEnhance = async () => {
    if (!description) return;
    setIsEnhancing(true);
    const improved = await enhanceDescription(description, type);
    setDescription(improved);
    setIsEnhancing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      type,
      title,
      origin,
      destination,
      description,
      specifications,
      dateAvailable,
      priceEstimate,
      createdAt: Date.now()
    });
  };

  const isCargo = type === ListingType.CARGO;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fadeIn">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white z-10">
          <h2 className="text-xl font-bold text-gray-900">
            {isCargo ? 'Publicar Nova Carga' : 'Anunciar Camião Disponível'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 rounded-full transition-colors">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Type Selection - Visually distinct */}
          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setType(ListingType.CARGO)}
              className={`relative p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all duration-200 ${
                isCargo 
                  ? 'border-orange-500 bg-orange-50 text-orange-700 shadow-sm ring-1 ring-orange-200' 
                  : 'border-gray-200 hover:border-orange-200 hover:bg-gray-50 text-gray-500'
              }`}
            >
              <div className={`p-2 rounded-full ${isCargo ? 'bg-orange-200' : 'bg-gray-100'}`}>
                <Box className={`h-6 w-6 ${isCargo ? 'text-orange-700' : 'text-gray-500'}`} />
              </div>
              <span className="font-bold">Tenho Carga</span>
              {isCargo && <div className="absolute -bottom-2 bg-orange-500 text-white text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wide font-bold">Selecionado</div>}
            </button>
            
            <button
              type="button"
              onClick={() => setType(ListingType.TRUCK)}
              className={`relative p-4 rounded-xl border-2 flex flex-col items-center gap-3 transition-all duration-200 ${
                !isCargo 
                  ? 'border-brand-500 bg-brand-50 text-brand-700 shadow-sm ring-1 ring-brand-200' 
                  : 'border-gray-200 hover:border-brand-200 hover:bg-gray-50 text-gray-500'
              }`}
            >
              <div className={`p-2 rounded-full ${!isCargo ? 'bg-brand-200' : 'bg-gray-100'}`}>
                <Truck className={`h-6 w-6 ${!isCargo ? 'text-brand-700' : 'text-gray-500'}`} />
              </div>
              <span className="font-bold">Tenho Camião</span>
               {!isCargo && <div className="absolute -bottom-2 bg-brand-500 text-white text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wide font-bold">Selecionado</div>}
            </button>
          </div>

          <div className="bg-gray-50/50 p-4 rounded-xl border border-gray-100 space-y-5">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                {isCargo ? 'O que pretende transportar?' : 'Modelo do Veículo / Título'}
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={isCargo ? "Ex: Carga de 200 Sacos de Cimento" : "Ex: Freightliner Cascadia 2020 + Contentor"}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 focus:border-brand-500 outline-none transition-shadow"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  {isCargo ? 'Local de Recolha' : 'Localização Atual (Base)'}
                </label>
                <input
                  required
                  type="text"
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder={isCargo ? "Cidade, Bairro ou Armazém" : "Onde está o camião agora?"}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  {isCargo ? 'Local de Entrega' : 'Destinos / Rotas Preferidas'}
                </label>
                <input
                  required
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder={isCargo ? "Cidade de Destino" : "Ex: Maputo, Beira ou 'Todo País'"}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
            </div>

            {/* Specs & Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                   <Scale className="h-4 w-4 text-gray-400" />
                   {isCargo ? 'Peso e Volume (Estimado)' : 'Capacidade e Tipo'}
                </label>
                <input
                  required
                  type="text"
                  value={specifications}
                  onChange={(e) => setSpecifications(e.target.value)}
                  placeholder={isCargo ? "Ex: 15 Toneladas, Precisa basculante" : "Ex: 30 Ton, Cavalo + Atrelado, Prancha"}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  {isCargo ? 'Data para Carregamento' : 'Disponível a partir de'}
                </label>
                <input
                  required
                  type="date"
                  value={dateAvailable}
                  onChange={(e) => setDateAvailable(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none text-gray-600"
                />
              </div>
            </div>

            {/* Price */}
             <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                   <Banknote className="h-4 w-4 text-gray-400" />
                   {isCargo ? 'Orçamento Estimado (MT) - Opcional' : 'Valor do Frete / Km (MT) - Opcional'}
                </label>
                <input
                  type="number"
                  value={priceEstimate}
                  onChange={(e) => setPriceEstimate(e.target.value)}
                  placeholder="Ex: 50000"
                  className="w-full px-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none"
                />
            </div>
          </div>

          {/* Description with AI */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
               <label className="block text-sm font-semibold text-gray-700">
                 {isCargo ? 'Detalhes da Carga' : 'Observações do Camião'}
               </label>
               <button
                type="button"
                onClick={handleEnhance}
                disabled={!description || isEnhancing}
                className={`text-xs flex items-center gap-1 px-2 py-1 rounded-md transition-colors ${
                    !description ? 'text-gray-300' : 'text-purple-600 hover:bg-purple-50 hover:text-purple-700'
                }`}
               >
                 <Sparkles className={`h-3 w-3 ${isEnhancing ? 'animate-spin' : ''}`} />
                 {isEnhancing ? 'Melhorando...' : 'Melhorar com IA'}
               </button>
            </div>
            <textarea
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder={isCargo 
                  ? "Descreva a mercadoria, necessidades especiais, tipo de embalagem..." 
                  : "Descreva o estado do veículo, experiência do motorista, extras (GPS, Seguros)..."
              }
              className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none resize-none"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">
                Use a IA para tornar seu anúncio mais profissional.
            </p>
          </div>

          <div className="pt-2 flex gap-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 rounded-xl border border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`flex-1 py-3 px-4 rounded-xl text-white font-semibold shadow-lg transition-all transform active:scale-95 ${
                  isCargo 
                  ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/20' 
                  : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/20'
              }`}
            >
              {isCargo ? 'Publicar Carga' : 'Publicar Camião'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};
import React, { useState } from 'react';
import { Listing, ListingType } from '../types';
import { MapPin, Calendar, Scale, Truck, Box, Sparkles, MessageSquare } from 'lucide-react';
import { findSmartMatch } from '../services/geminiService';

interface ListingCardProps {
  listing: Listing;
  allListings: Listing[]; // Needed for AI matching context
  isOwnListing: boolean;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, allListings, isOwnListing }) => {
  const [aiAnalysis, setAiAnalysis] = useState<{ loading: boolean; result: string | null }>({
    loading: false,
    result: null
  });

  const isCargo = listing.type === ListingType.CARGO;

  const handleSmartMatch = async () => {
    setAiAnalysis({ loading: true, result: null });
    
    // Filter candidates: if this is cargo, look for trucks, vice versa.
    const candidates = allListings.filter(l => 
      l.type !== listing.type && l.userId !== listing.userId
    );

    const match = await findSmartMatch(listing, candidates);
    
    let resultText = "";
    if (match.matchId) {
      const matchedItem = candidates.find(c => c.id === match.matchId);
      resultText = `🎯 Melhor opção encontrada: ${matchedItem?.title} (${matchedItem?.userName}). Motivo: ${match.reason}`;
    } else {
      resultText = `⚠️ ${match.reason}`;
    }

    setAiAnalysis({ loading: false, result: resultText });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
      <div className={`h-2 w-full ${isCargo ? 'bg-orange-500' : 'bg-brand-500'}`} />
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-3">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
              isCargo ? 'bg-orange-100 text-orange-800' : 'bg-brand-100 text-brand-800'
            }`}>
              {isCargo ? 'Carga' : 'Transporte'}
            </span>
            <span className="text-xs text-gray-500">
              {new Date(listing.createdAt).toLocaleDateString('pt-MZ')}
            </span>
          </div>
          {listing.priceEstimate && (
             <span className="font-semibold text-green-700 bg-green-50 px-2 py-1 rounded text-sm">
               {listing.priceEstimate} MT
             </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-gray-900 mb-1">{listing.title}</h3>
        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{listing.description}</p>

        <div className="space-y-2 text-sm text-gray-700 mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-400" />
            <span className="font-medium">De:</span> {listing.origin}
            <span className="mx-1">→</span>
            <span className="font-medium">Para:</span> {listing.destination}
          </div>
          
          <div className="flex items-center gap-2">
            {isCargo ? <Box className="h-4 w-4 text-gray-400" /> : <Truck className="h-4 w-4 text-gray-400" />}
            <span className="font-medium">Specs:</span> {listing.specifications}
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-400" />
            <span className="font-medium">Data:</span> {listing.dateAvailable}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-gray-500">
                <div className="h-6 w-6 rounded-full bg-gray-200 flex items-center justify-center font-bold text-gray-600">
                    {listing.userName.charAt(0)}
                </div>
                {listing.userName}
            </div>

            <div className="flex gap-2">
                <button 
                  onClick={handleSmartMatch}
                  disabled={aiAnalysis.loading}
                  className="flex items-center gap-1 text-xs font-medium text-purple-600 hover:bg-purple-50 px-3 py-1.5 rounded-md transition-colors border border-purple-100"
                >
                    <Sparkles className={`h-3 w-3 ${aiAnalysis.loading ? 'animate-spin' : ''}`} />
                    {aiAnalysis.loading ? 'Analisando...' : 'IA Match'}
                </button>
                <button className="flex items-center gap-1 text-xs font-medium text-brand-600 hover:bg-brand-50 px-3 py-1.5 rounded-md transition-colors border border-brand-100">
                    <MessageSquare className="h-3 w-3" />
                    Contactar
                </button>
            </div>
        </div>

        {aiAnalysis.result && (
            <div className="mt-3 p-3 bg-purple-50 text-purple-900 text-sm rounded-lg border border-purple-100 animate-fadeIn">
                {aiAnalysis.result}
            </div>
        )}
      </div>
    </div>
  );
};
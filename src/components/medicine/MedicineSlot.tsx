import React from 'react';
import { Plus } from 'lucide-react';
import { Medicine } from '../../types';
import { MedicineCard } from './MedicineCard';

interface MedicineSlotProps {
  slot: Medicine['slot'];
  medicines: Medicine[];
  onAddMedicine: (slot: Medicine['slot']) => void;
  onEditMedicine: (medicine: Medicine) => void;
  onDeleteMedicine: (id: string) => void;
}

export const MedicineSlot: React.FC<MedicineSlotProps> = ({
  slot,
  medicines,
  onAddMedicine,
  onEditMedicine,
  onDeleteMedicine
}) => {
  const getSlotColor = (slot: string) => {
    switch (slot) {
      case 'morning':
        return 'from-yellow-400 to-orange-500';
      case 'afternoon':
        return 'from-blue-400 to-blue-600';
      case 'evening':
        return 'from-purple-400 to-indigo-600';
      default:
        return 'from-gray-400 to-gray-600';
    }
  };

  const getSlotIcon = (slot: string) => {
    switch (slot) {
      case 'morning':
        return '🌅';
      case 'afternoon':
        return '☀️';
      case 'evening':
        return '🌙';
      default:
        return '💊';
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className={`bg-gradient-to-r ${getSlotColor(slot)} p-4`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">{getSlotIcon(slot)}</span>
            <div>
              <h2 className="text-xl font-bold text-white capitalize">{slot}</h2>
              <p className="text-white/80 text-sm">
                {medicines.length} medicine{medicines.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
          <button
            onClick={() => onAddMedicine(slot)}
            className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors duration-200"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-4">
        {medicines.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-4">No medicines added for {slot}</p>
            <button
              onClick={() => onAddMedicine(slot)}
              className={`px-4 py-2 bg-gradient-to-r ${getSlotColor(slot)} text-white rounded-lg hover:opacity-90 transition-all duration-200 transform hover:scale-105`}
            >
              Add First Medicine
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {medicines.map((medicine) => (
              <MedicineCard
                key={medicine.id}
                medicine={medicine}
                onEdit={onEditMedicine}
                onDelete={onDeleteMedicine}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
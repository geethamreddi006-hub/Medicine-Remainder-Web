import React from 'react';
import { Clock, Trash2, Edit3, Camera } from 'lucide-react';
import { Medicine } from '../../types';

interface MedicineCardProps {
  medicine: Medicine;
  onEdit: (medicine: Medicine) => void;
  onDelete: (id: string) => void;
}

export const MedicineCard: React.FC<MedicineCardProps> = ({ medicine, onEdit, onDelete }) => {
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour24 = parseInt(hours);
    const ampm = hour24 >= 12 ? 'PM' : 'AM';
    const hour12 = hour24 % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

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
    <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <div className={`h-2 bg-gradient-to-r ${getSlotColor(medicine.slot)}`}></div>
      
      <div className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-lg">{getSlotIcon(medicine.slot)}</span>
              <h3 className="font-semibold text-gray-800 capitalize">{medicine.slot}</h3>
            </div>
            <h4 className="text-lg font-bold text-gray-900 mb-1">{medicine.name}</h4>
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => onEdit(medicine)}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors duration-200"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              onClick={() => onDelete(medicine.id)}
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center space-x-2 mb-3">
          <Clock className="w-4 h-4 text-gray-400" />
          <span className="text-sm font-medium text-gray-600">{formatTime(medicine.time)}</span>
          <span className={`px-2 py-1 text-xs rounded-full ${
            medicine.isDaily 
              ? 'bg-green-100 text-green-800' 
              : 'bg-blue-100 text-blue-800'
          }`}>
            {medicine.isDaily ? 'Daily' : 'One-time'}
          </span>
        </div>

        {medicine.imageUrl ? (
          <div className="flex items-center justify-center bg-gray-50 rounded-lg p-3">
            <img
              src={medicine.imageUrl}
              alt={medicine.name}
              className="w-16 h-16 object-cover rounded-lg shadow-sm"
            />
          </div>
        ) : (
          <div className="flex items-center justify-center bg-gray-50 rounded-lg p-6">
            <Camera className="w-8 h-8 text-gray-300" />
          </div>
        )}
      </div>
    </div>
  );
};
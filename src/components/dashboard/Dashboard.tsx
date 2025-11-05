import React, { useState } from 'react';
import { Clock, Bell } from 'lucide-react';
import { Medicine } from '../../types';
import { useMedicine } from '../../context/MedicineContext';
import { useAuth } from '../../context/AuthContext';
import { MedicineSlot } from '../medicine/MedicineSlot';
import { MedicineForm } from '../medicine/MedicineForm';
import { NotificationSystem } from '../notifications/NotificationSystem';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { 
    medicines, 
    addMedicine, 
    updateMedicine, 
    deleteMedicine, 
    getMedicinesBySlot 
  } = useMedicine();
  
  const [showForm, setShowForm] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<Medicine['slot'] | null>(null);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);

  const handleAddMedicine = (slot: Medicine['slot']) => {
    setSelectedSlot(slot);
    setEditingMedicine(null);
    setShowForm(true);
  };

  const handleEditMedicine = (medicine: Medicine) => {
    setSelectedSlot(medicine.slot);
    setEditingMedicine(medicine);
    setShowForm(true);
  };

  const handleFormSubmit = async (data: any) => {
    if (editingMedicine) {
      const success = await updateMedicine(editingMedicine.id, {
        name: data.name,
        time: data.time,
        isDaily: data.isDaily,
        imageUrl: data.image ? URL.createObjectURL(data.image) : editingMedicine.imageUrl
      });
      if (success) {
        setShowForm(false);
        setEditingMedicine(null);
        setSelectedSlot(null);
      }
    } else if (selectedSlot) {
      const success = await addMedicine(selectedSlot, data);
      if (success) {
        setShowForm(false);
        setSelectedSlot(null);
      }
    }
  };

  const handleDeleteMedicine = async (id: string) => {
    if (confirm('Are you sure you want to delete this medicine reminder?')) {
      await deleteMedicine(id);
    }
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setSelectedSlot(null);
    setEditingMedicine(null);
  };

  const morningMedicines = getMedicinesBySlot('morning');
  const afternoonMedicines = getMedicinesBySlot('afternoon');
  const eveningMedicines = getMedicinesBySlot('evening');

  const getUpcomingReminders = () => {
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    
    return medicines
      .filter(med => med.isActive)
      .map(med => {
        const [hours, minutes] = med.time.split(':').map(Number);
        const medTime = hours * 60 + minutes;
        return {
          ...med,
          minutesUntil: medTime > currentTime ? medTime - currentTime : (24 * 60) - currentTime + medTime
        };
      })
      .sort((a, b) => a.minutesUntil - b.minutesUntil)
      .slice(0, 3);
  };

  const formatTimeUntil = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}m`;
    } else if (minutes < 24 * 60) {
      const hours = Math.floor(minutes / 60);
      const mins = minutes % 60;
      return `${hours}h ${mins}m`;
    } else {
      return 'Tomorrow';
    }
  };
  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Welcome back, {user?.name}! 👋
                </h1>
                <p className="text-gray-600">Manage your daily medication schedule</p>
              </div>
              
              {medicines.length > 0 && (
                <div className="mt-4 lg:mt-0">
                  <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                    <div className="flex items-center space-x-2 mb-3">
                      <Clock className="w-5 h-5 text-blue-500" />
                      <h3 className="font-semibold text-gray-800">Next Reminders</h3>
                    </div>
                    <div className="space-y-2">
                      {getUpcomingReminders().map(med => (
                        <div key={med.id} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{med.name}</span>
                          <span className="font-medium text-blue-600">
                            in {formatTimeUntil(med.minutesUntil)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <MedicineSlot
              slot="morning"
              medicines={morningMedicines}
              onAddMedicine={handleAddMedicine}
              onEditMedicine={handleEditMedicine}
              onDeleteMedicine={handleDeleteMedicine}
            />
            
            <MedicineSlot
              slot="afternoon"
              medicines={afternoonMedicines}
              onAddMedicine={handleAddMedicine}
              onEditMedicine={handleEditMedicine}
              onDeleteMedicine={handleDeleteMedicine}
            />
            
            <MedicineSlot
              slot="evening"
              medicines={eveningMedicines}
              onAddMedicine={handleAddMedicine}
              onEditMedicine={handleEditMedicine}
              onDeleteMedicine={handleDeleteMedicine}
            />
          </div>

          {medicines.length === 0 && (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-500 to-teal-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bell className="w-12 h-12 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to MedReminder, {user?.name}!
              </h2>
              <p className="text-gray-600 mb-6 max-w-md mx-auto">
                Start by adding your first medicine reminder. Choose a time slot and set up your medication schedule.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => handleAddMedicine('morning')}
                  className="px-6 py-3 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg hover:opacity-90 transition-all duration-200 transform hover:scale-105"
                >
                  Add Morning Medicine
                </button>
                <button
                  onClick={() => handleAddMedicine('afternoon')}
                  className="px-6 py-3 bg-gradient-to-r from-blue-400 to-blue-600 text-white rounded-lg hover:opacity-90 transition-all duration-200 transform hover:scale-105"
                >
                  Add Afternoon Medicine
                </button>
                <button
                  onClick={() => handleAddMedicine('evening')}
                  className="px-6 py-3 bg-gradient-to-r from-purple-400 to-indigo-600 text-white rounded-lg hover:opacity-90 transition-all duration-200 transform hover:scale-105"
                >
                  Add Evening Medicine
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showForm && selectedSlot && (
        <MedicineForm
          slot={selectedSlot}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
          initialData={editingMedicine || undefined}
        />
      )}

      <NotificationSystem />
    </>
  );
};
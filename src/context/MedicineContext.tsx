import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Medicine, MedicineFormData } from '../types';
import { useAuth } from './AuthContext';

interface MedicineContextType {
  medicines: Medicine[];
  addMedicine: (slot: Medicine['slot'], data: MedicineFormData) => Promise<boolean>;
  updateMedicine: (id: string, data: Partial<Medicine>) => Promise<boolean>;
  deleteMedicine: (id: string) => Promise<boolean>;
  getMedicinesBySlot: (slot: Medicine['slot']) => Medicine[];
}

const MedicineContext = createContext<MedicineContextType | undefined>(undefined);

export const useMedicine = () => {
  const context = useContext(MedicineContext);
  if (context === undefined) {
    throw new Error('useMedicine must be used within a MedicineProvider');
  }
  return context;
};

interface MedicineProviderProps {
  children: ReactNode;
}

export const MedicineProvider: React.FC<MedicineProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [medicines, setMedicines] = useState<Medicine[]>([]);

  useEffect(() => {
    if (user) {
      loadMedicines();
    } else {
      setMedicines([]);
    }
  }, [user]);

  const loadMedicines = () => {
    if (!user) return;
    
    const savedMedicines = localStorage.getItem(`medReminder_medicines_${user.id}`);
    if (savedMedicines) {
      try {
        setMedicines(JSON.parse(savedMedicines));
      } catch {
        setMedicines([]);
      }
    }
  };

  const saveMedicines = (newMedicines: Medicine[]) => {
    if (!user) return;
    
    localStorage.setItem(`medReminder_medicines_${user.id}`, JSON.stringify(newMedicines));
    setMedicines(newMedicines);
  };

  const addMedicine = async (slot: Medicine['slot'], data: MedicineFormData): Promise<boolean> => {
    if (!user) return false;

    try {
      let imageUrl = '';
      if (data.image) {
        // In a real app, you would upload to a server
        // For demo, we'll create a local URL
        imageUrl = URL.createObjectURL(data.image);
      }

      const newMedicine: Medicine = {
        id: Date.now().toString(),
        name: data.name,
        time: data.time,
        slot,
        imageUrl,
        isDaily: data.isDaily,
        userId: user.id,
        isActive: true,
        createdAt: new Date().toISOString()
      };

      const updatedMedicines = [...medicines, newMedicine];
      saveMedicines(updatedMedicines);
      return true;
    } catch (error) {
      console.error('Add medicine error:', error);
      return false;
    }
  };

  const updateMedicine = async (id: string, data: Partial<Medicine>): Promise<boolean> => {
    try {
      const updatedMedicines = medicines.map(med => 
        med.id === id ? { ...med, ...data } : med
      );
      saveMedicines(updatedMedicines);
      return true;
    } catch (error) {
      console.error('Update medicine error:', error);
      return false;
    }
  };

  const deleteMedicine = async (id: string): Promise<boolean> => {
    try {
      const updatedMedicines = medicines.filter(med => med.id !== id);
      saveMedicines(updatedMedicines);
      return true;
    } catch (error) {
      console.error('Delete medicine error:', error);
      return false;
    }
  };

  const getMedicinesBySlot = (slot: Medicine['slot']) => {
    return medicines.filter(med => med.slot === slot && med.isActive);
  };

  return (
    <MedicineContext.Provider value={{
      medicines,
      addMedicine,
      updateMedicine,
      deleteMedicine,
      getMedicinesBySlot
    }}>
      {children}
    </MedicineContext.Provider>
  );
};
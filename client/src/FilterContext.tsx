import React, { createContext, useContext, useState, useEffect } from 'react';

export interface FilterState {
  hour: number | null;
  category: string | null;
  search: string | null;
  district: string;
  timeSlice: string;
  startDate: string;
  endDate: string;
}

interface FilterContextType {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  updateFilter: <K extends keyof FilterState>(key: K, value: FilterState[K]) => void;
  clearFilters: () => void;
  immediateSearch: string;
  setImmediateSearch: (val: string) => void;
}

const defaultState: FilterState = {
  hour: null,
  category: null,
  search: null,
  district: '',
  timeSlice: '',
  startDate: '',
  endDate: '',
};

export const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [filters, setFilters] = useState<FilterState>(defaultState);
  const [immediateSearch, setImmediateSearch] = useState<string>('');

  // Debounce immediateSearch into filters.search by 150ms
  useEffect(() => {
    const handler = setTimeout(() => {
      setFilters(prev => ({ ...prev, search: immediateSearch.trim() || null }));
    }, 150);

    return () => {
      clearTimeout(handler);
    };
  }, [immediateSearch]);

  const updateFilter = <K extends keyof FilterState>(key: K, value: FilterState[K]) => {
    if (key === 'search') {
      setImmediateSearch((value as string) || '');
    } else {
      setFilters(prev => ({ ...prev, [key]: value }));
    }
  };

  const clearFilters = () => {
    setFilters(defaultState);
    setImmediateSearch('');
  };

  return (
    <FilterContext.Provider value={{ filters, setFilters, updateFilter, clearFilters, immediateSearch, setImmediateSearch }}>
      {children}
    </FilterContext.Provider>
  );
};

export const useFilters = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilters must be used within a FilterProvider');
  }
  return context;
};

import React, { createContext, useContext, useState, useCallback } from 'react';

const HomeRefreshContext = createContext({
  refreshKey: 0,
  triggerHomeRefresh: () => {},
});

export const HomeRefreshProvider = ({ children }) => {
  const [refreshKey, setRefreshKey] = useState(0);
  const triggerHomeRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);
  return (
    <HomeRefreshContext.Provider value={{ refreshKey, triggerHomeRefresh }}>
      {children}
    </HomeRefreshContext.Provider>
  );
};

export const useHomeRefresh = () => useContext(HomeRefreshContext);
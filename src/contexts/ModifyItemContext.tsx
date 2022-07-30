import React, { createContext, useState, FC } from 'react';

const ModifyItemContext = createContext({
  showModify: false,
  setModifyBool: (newBool: boolean) => {},
});

interface ModifyItemProviderProps {
  children: any;
}

const ModifyItemProvider: FC<ModifyItemProviderProps> = ({ children }) => {
  const [showModify, setShowModify] = useState<boolean>(false);

  const setModifyBool = (newBool: boolean) => {
    setShowModify(newBool);
  };

  return (
    <ModifyItemContext.Provider value={{ showModify, setModifyBool }}>
      {children}
    </ModifyItemContext.Provider>
  );
};

export { ModifyItemContext, ModifyItemProvider };

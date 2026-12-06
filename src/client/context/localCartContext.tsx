import {
  Dispatch,
  SetStateAction,
  createContext,
  useContext,
  useState,
} from "react";
import { ICartItem } from "~/server/types/common";

const LocalCartContext = createContext<{
  localItems: ICartItem[];
  setLocalItems: Dispatch<SetStateAction<ICartItem[]>>;
}>({ localItems: [], setLocalItems: () => {} });

export const LocalCartContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [localItems, setLocalItems] = useState<ICartItem[]>([]);

  return (
    <LocalCartContext.Provider value={{ localItems, setLocalItems }}>
      {children}
    </LocalCartContext.Provider>
  );
};

export const useLocalCartContext = () => useContext(LocalCartContext);

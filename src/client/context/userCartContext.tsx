import {
  Dispatch,
  SetStateAction,
  createContext,
  useContext,
  useState,
} from "react";
import { ICartItemWithProduct } from "~/server/types/common";

const UserCartContext = createContext<{
  userItems: ICartItemWithProduct[];
  setUserItems: Dispatch<SetStateAction<ICartItemWithProduct[]>>;
}>({ userItems: [], setUserItems: () => {} });

export const UserCartContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [userItems, setUserItems] = useState<ICartItemWithProduct[]>([]);

  return (
    <UserCartContext.Provider value={{ userItems, setUserItems }}>
      {children}
    </UserCartContext.Provider>
  );
};

export const useUserCartContext = () => useContext(UserCartContext);

import {
  Dispatch,
  SetStateAction,
  createContext,
  useContext,
  useState,
} from "react";
import { IUserData } from "~/server/types/common";

const UserContext = createContext<{
  user: IUserData["user"];
  setUser: Dispatch<SetStateAction<IUserData["user"]>>;
}>({ user: null, setUser: () => {} });

export const UserContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [user, setUser] = useState<IUserData["user"]>(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => useContext(UserContext);

import React,{createContext,useContext,useState} from "react";
const Ctx = createContext(null);
export function AdminProvider({children}){
  const [isAdmin,setIsAdmin] = useState(()=>!!localStorage.getItem("arena_token"));
  const login  = t => { localStorage.setItem("arena_token",t); setIsAdmin(true); };
  const logout = () => { localStorage.removeItem("arena_token"); setIsAdmin(false); };
  return <Ctx.Provider value={{isAdmin,login,logout}}>{children}</Ctx.Provider>;
}
export const useAdmin = () => useContext(Ctx);

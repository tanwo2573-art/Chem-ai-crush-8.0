/* © 2026 CHEM AI CRUSH — Автор: Нұрахмет Таңшолпан Серікқызы. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { installChem81Api, restoreEmailSession, logoutChem, type ChemUser } from './chem81Api';
installChem81Api();
export type AuthUser=ChemUser;
interface AuthContextValue {user:AuthUser|null;token:string|null;setSession:(token:string,user:AuthUser)=>void;logout:()=>void}
const AuthContext=createContext<AuthContextValue|null>(null);
export function AuthProvider({children}:{children:ReactNode}){
 const [token,setToken]=useState<string|null>(null);const [user,setUser]=useState<AuthUser|null>(null);
 const [loading,setLoading]=useState(true);
 useEffect(()=>{
   let live=true;
   const reset=()=>{setToken(null);setUser(null)};
   window.addEventListener('chem81:logout',reset);
   void restoreEmailSession().then(s=>{
     if(!live)return;
     if(s){setToken(s.token);setUser(s.user)}
     setLoading(false);
   });
   return ()=>{live=false;window.removeEventListener('chem81:logout',reset)};
 },[]);
 if(loading)return <div role="status">Жүктелуде…</div>;
 const setSession=(t:string,u:AuthUser)=>{setToken(t);setUser(u)};
 const logout=()=>{setToken(null);setUser(null);void logoutChem()};
 return <AuthContext.Provider value={{user,token,setSession,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth():AuthContextValue{const ctx=useContext(AuthContext);if(!ctx)throw new Error('useAuth must be used inside AuthProvider');return ctx;}

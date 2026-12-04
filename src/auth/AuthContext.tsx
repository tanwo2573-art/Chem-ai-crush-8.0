/* © 2026 CHEM AI CRUSH — Автор: Нұрахмет Таңшолпан Серікқызы. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { installChem81Api, restoreEmailSession, logoutChem, type ChemUser } from './chem81Api';
installChem81Api();
export type AuthUser=ChemUser;
interface AuthContextValue {user:AuthUser|null;token:string|null;setSession:(token:string,user:AuthUser)=>void;logout:()=>void}
const AuthContext=createContext<AuthContextValue|null>(null);
export function AuthProvider({children}:{children:ReactNode}){
 const [token,setToken]=useState<string|null>(null);const [user,setUser]=useState<AuthUser|null>(null);
 useEffect(()=>{let live=true;void restoreEmailSession().then(s=>{if(live&&s){setToken(s.token);setUser(s.user)}});return()=>{live=false}},[]);
 const setSession=(t:string,u:AuthUser)=>{setToken(t);setUser(u)};
 const logout=()=>{setToken(null);setUser(null);void logoutChem()};
 return <AuthContext.Provider value={{user,token,setSession,logout}}>{children}</AuthContext.Provider>;
}
export function useAuth():AuthContextValue{const ctx=useContext(AuthContext);if(!ctx)throw new Error('useAuth must be used inside AuthProvider');return ctx;}

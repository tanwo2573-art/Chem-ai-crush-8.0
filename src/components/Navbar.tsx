/* © 2026 CHEM AI CRUSH 10.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

import { Bell, Menu, Search, User, X } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { LEARNING_MODULES } from '../data/learningModules';

export type ActiveRoute =
  | 'overview'
  | 'learning'
  | 'lab360'
  | 'constructor'
  | 'system-detail'
  | 'periodic'
  | 'academy'
  | 'calculators'
  | 'unt'
  | 'olympiad'
  | 'ebq'
  | 'teacher'
  | 'author'
  | 'copyright'
  | 'quest';

interface NavbarProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute, anchorId?: string) => void;
  onOpenAuthModal?: () => void;
  onOpenSearchModal?: () => void;
  onOpenNotifications?: () => void;
}

export function Navbar({
  activeRoute,
  onNavigate,
  onOpenAuthModal,
  onOpenSearchModal,
  onOpenNotifications,
}: NavbarProps) {
  const { user, token } = useAuth();
  const accountLabel = user && token ? 'Жеке кабинет' : 'Кіру / Тіркелу';
  const [mobileOpen, setMobileOpen] = useState(false);

  const [search,setSearch] = useState<string|null>(null);
  const modules: [ActiveRoute,string,string?][] = [
    ...LEARNING_MODULES.map((m):[ActiveRoute,string,string]=>['learning',m.name+' · '+m.title,m.id]),
    ['lab360','Виртуалды 3D зертхана'], ['constructor','Атом конструкторы'],
    ['periodic','Периодтық кесте'], ['academy','Химия академиясы'],
    ['calculators','Калькуляторлар'], ['unt','ҰБТ-2026'], ['olympiad','Олимпиада'],
    ['teacher','Жеке кабинет · Мұғалім және оқушы'], ['ebq','Инклюзивті білім'],
    ['quest','Ойын миссиялары'], ['author','Автор туралы']
  ];
  const matches = modules.filter(([,label])=>label.toLowerCase().includes(search?.trim().toLowerCase() || ''));

  const handleLink = (route: ActiveRoute, anchorId?: string) => {
    setMobileOpen(false);
    setSearch(null);
    onNavigate(route, anchorId);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-[#E5DDF7]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-1 sm:gap-4">
        {/* LEFT: CHEM AI CRUSH 10.0 logo */}
        <button
          type="button"
          onClick={() => handleLink('overview')}
          className="font-display text-xs sm:text-base xl:text-lg font-extrabold tracking-tight text-[#2E1065] hover:text-[#4C1D95] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          CHEM AI CRUSH 10.0
        </button>

        {/* CENTER: Басты бет | Платформа туралы | Қолдау | Автор туралы */}
        <nav
          aria-label="Негізгі навигация"
          className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#4C3D70]"
        >
          <button
            type="button"
            onClick={() => handleLink('overview')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeRoute === 'overview'
                ? 'text-[#4C1D95] font-bold border-b-2 border-[#4C1D95] pb-0.5'
                : 'hover:text-[#2E1065]'
            }`}
          >
            Басты бет
          </button>
          <button
            type="button"
            onClick={() => handleLink('overview', 'systems-directory')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeRoute === 'system-detail'
                ? 'text-[#4C1D95] font-bold border-b-2 border-[#4C1D95] pb-0.5'
                : 'hover:text-[#2E1065]'
            }`}
          >
            Платформа туралы
          </button>
          <button
            type="button"
            onClick={() => handleLink('calculators')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeRoute === 'calculators'
                ? 'text-[#4C1D95] font-bold border-b-2 border-[#4C1D95] pb-0.5'
                : 'hover:text-[#2E1065]'
            }`}
          >
            Қолдау
          </button>
          <button
            type="button"
            onClick={() => handleLink('author')}
            className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeRoute === 'author'
                ? 'text-[#4C1D95] font-bold border-b-2 border-[#4C1D95] pb-0.5'
                : 'hover:text-[#2E1065]'
            }`}
          >
            Автор туралы
          </button>
        </nav>

        {/* RIGHT: Search | Notifications | Кіру / Тіркелу */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearchModal ?? (()=>{setMobileOpen(false);setSearch(search===null?'':null)})}
            aria-label="Іздеу"
            className="w-9 h-9 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] flex items-center justify-center text-[#4C3D70] hover:text-[#4C1D95] hover:border-[#4C1D95] transition-colors cursor-pointer"
          >
            <Search className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenNotifications ?? (()=>handleLink('overview','platform-news'))}
            aria-label="Хабарламалар"
            className="w-9 h-9 rounded-lg border border-[#DDD6FE] bg-[#FAF9FE] flex items-center justify-center text-[#4C3D70] hover:text-[#4C1D95] hover:border-[#4C1D95] transition-colors cursor-pointer relative"
          >
            <Bell className="w-4 h-4" />
            <span className="w-2 h-2 rounded-full bg-[#0891B2] absolute top-1.5 right-1.5" />
          </button>

          <button
            type="button"
            onClick={()=>handleLink('teacher')}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4C1D95] text-white text-xs sm:text-sm font-semibold hover:bg-[#3B1578] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-[#22D3EE]" />
            <span>{accountLabel}</span>
          </button>

          <button
            type="button"
            onClick={() => {setSearch(null);setMobileOpen(prev=>!prev)}}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Мәзірді жабу' : 'Мәзірді ашу'}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DDD6FE] text-[#2E1065] hover:bg-[#F4F1FC] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {search!==null && <div className="max-w-xl mx-auto p-3 max-h-[65vh] overflow-y-auto" onKeyDown={e=>{if(e.key==='Escape')setSearch(null)}}>
        <input autoFocus type="search" aria-label="Модульді іздеу" placeholder="Модульді іздеу" className="w-full rounded-lg border p-2" value={search} onChange={e=>setSearch(e.target.value)}/>
        {matches.map(([route,label,module])=><button key={module??route} className="block w-full text-left p-2 text-sm hover:bg-[#F4F1FC]" onClick={()=>handleLink(route,module)}>{label}</button>)}
        {!matches.length && <p role="status">Модуль табылмады</p>}
      </div>}
      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="xl:hidden max-h-[75vh] overflow-y-auto border-t border-[#E5DDF7] bg-white px-4 py-3 space-y-1.5">
          <button
            type="button"
            onClick={() => handleLink('overview')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1065] hover:bg-[#F4F1FC]"
          >
            Басты бет
          </button>
          <button
            type="button"
            onClick={() => handleLink('overview', 'systems-directory')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1065] hover:bg-[#F4F1FC]"
          >
            Платформа туралы
          </button>
          <button
            type="button"
            onClick={() => handleLink('calculators')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1065] hover:bg-[#F4F1FC]"
          >
            Қолдау
          </button>
          <button
            type="button"
            onClick={() => handleLink('author')}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#2E1065] hover:bg-[#F4F1FC]"
          >
            Автор туралы
          </button>
          <p className="px-3 pt-2 font-bold text-xs text-[#6D28D9]">CHEM 10.0 · Оқу модульдері</p>
          {LEARNING_MODULES.map(m=><button key={m.id} type="button" className="w-full text-left px-3 py-2.5 rounded-lg text-sm text-[#2E1065] hover:bg-[#F4F1FC]" onClick={()=>handleLink('learning',m.id)}>{m.emoji} {m.name} · {m.title}</button>)}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAuthModal?.();
            }}
            className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-white bg-[#4C1D95]"
          >
            {accountLabel}
          </button>
        </div>
      )}
    </header>
  );
}

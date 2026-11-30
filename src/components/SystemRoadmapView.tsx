import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Link2 } from 'lucide-react';
import { PLATFORM_SYSTEMS, type PlatformSystem, type SystemId } from '../data/platformSystems';

interface SystemRoadmapViewProps {
  system: PlatformSystem;
  onBack: () => void;
  onSelectSystem: (id: SystemId) => void;
  onOpenConstructor: () => void;
}

export function SystemRoadmapView({
  system,
  onBack,
  onSelectSystem,
  onOpenConstructor,
}: SystemRoadmapViewProps) {
  const connectedSystems = PLATFORM_SYSTEMS.filter((s) => system.connectedTo.includes(s.id));

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#DDD6FE] bg-white text-sm font-medium text-[#2E1065] hover:border-[#4C1D95] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Экожүйеге оралу</span>
        </button>

        <div className="text-sm font-medium flex items-center gap-2">
          {system.status === 'active' ? (
            <span className="text-[#0891B2] font-semibold">● {system.statusLabelKk}</span>
          ) : (
            <span className="text-[#6D28D9] font-medium">○ {system.statusLabelKk}</span>
          )}
        </div>
      </div>

      {/* Main Module Architecture Card */}
      <div className="bg-white border border-[#E5DDF7] rounded-2xl p-6 sm:p-10 space-y-8">
        <div className="space-y-3 max-w-3xl">
          <div className="text-xs font-mono text-[#6B5B8D] tracking-wide">
            {system.index}. {system.code} · {system.shortRoleKk}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#170F2B] text-balance">
            {system.titleKk}
          </h1>
          <p className="text-base text-[#4C3D70] leading-relaxed">{system.descriptionKk}</p>
        </div>

        {/* Status Disclosure Box (no thick left border cliché, clean hairline container) */}
        {system.status === 'in_development' ? (
          <div className="bg-[#F8F6FF] border border-[#DDD6FE] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#6D28D9] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#2E1065]">
                  Бұл модуль әзірлену кезеңінде
                </p>
                <p className="text-sm text-[#5B4D7A]">
                  Платформаның іргетасы мен өзара байланыс архитектурасы құрылды. Қазіргі уақытта
                  CHEM LAB 360° жүйесіндегі 3D Атом моделі конструкторы толық жұмыс істеп тұр.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenConstructor}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#4C1D95] text-white text-sm font-medium hover:bg-[#3B1578] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>3D Конструкторды ашу</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="bg-[#ECFEFF] border border-[#A5F3FC] rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#0891B2] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#164E63]">
                  Модуль белсенді · Пайдалануға дайын
                </p>
                <p className="text-sm text-[#155E75]">
                  {system.activeModuleLabelKk ?? system.titleKk} — жүйелік функционалы толық іске
                  қосылған.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenConstructor}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#0891B2] text-white text-sm font-semibold hover:bg-[#0E7490] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{system.launchCtaKk ?? 'Модульді іске қосу'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Two-column capabilities & interconnections */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-[#EFEAF9]">
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#170F2B]">
              Жоспарланған және іске асырылған мүмкіндіктер
            </h2>
            <ul className="space-y-3">
              {system.plannedCapabilitiesKk.map((cap, idx) => (
                <li
                  key={cap}
                  className="flex items-start gap-3 text-sm text-[#3C2D5E] leading-relaxed"
                >
                  <span className="font-mono text-xs text-[#6D28D9] font-semibold mt-0.5">
                    0{idx + 1}.
                  </span>
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-[#170F2B] flex items-center gap-2">
              <Link2 className="w-4 h-4 text-[#0891B2]" />
              <span>Өзара байланысқан жүйелер</span>
            </h2>
            <div className="space-y-3">
              {connectedSystems.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => onSelectSystem(rel.id)}
                  className="w-full text-left p-4 rounded-xl border border-[#E5DDF7] hover:border-[#4C1D95] bg-[#FAF9FE] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="text-xs font-mono text-[#6B5B8D]">{rel.code}</div>
                    <div className="text-sm font-semibold text-[#170F2B] truncate">
                      {rel.titleKk}
                    </div>
                  </div>
                  <span className="text-xs font-medium text-[#4C1D95] whitespace-nowrap shrink-0">
                    {rel.status === 'active' ? '● Белсенді' : '○ Жоспарда'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

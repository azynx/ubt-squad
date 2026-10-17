import React from 'react';

export function SquadPlannerMain() {
  return (
    <div className="p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            SQUAD PLANNER
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            ҰБТ-ға дайындық жоспары мен жеке күнтізбе
          </p>
        </div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-slate-300">
        Жеке оқу мақсаттары мен апталық кесте.
      </div>
    </div>
  );
}

export default SquadPlannerMain;

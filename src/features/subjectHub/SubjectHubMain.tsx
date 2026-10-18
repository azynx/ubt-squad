import React from 'react';

export function SubjectHubMain({ subjectId }: { subjectId: string }) {
  return (
    <div className="p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100 uppercase">
            {subjectId} Hub
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Пән бойынша жеке оқу бағдарламасы мен тақырыптар
          </p>
        </div>
      </div>
      <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6">
        <p className="text-slate-300">
          Бұл бөлімде пәннің оқу бірліктері мен тақырыптық модульдері жинақталған.
        </p>
      </div>
    </div>
  );
}

export default SubjectHubMain;

import type { RefObject } from 'react';
const steps = [
  { label: 'Votre offre', title: 'Qu’avez-vous envie de partager ?', description: 'Un objet à prêter, à donner ou une bonne découverte : à vous de choisir.' },
  { label: 'Les détails', title: 'Faisons les présentations.', description: 'Quelques informations pour aider vos collègues à se projeter.' },
  { label: 'Images et liens', title: 'La petite touche qui donne envie.', description: 'Une photo, un lien utile… et votre annonce est prête à être partagée.' },
];

function StepArt({ step }: { step: number }) {
  return <svg className="listing-step-art" viewBox="0 0 220 140" fill="none" aria-hidden="true">
    <ellipse cx="111" cy="124" rx="85" ry="8" fill="#d7e9e7" />
    <path d="M26 88C9 42 57 8 103 20s70-5 89 26 1 74-44 72S42 133 26 88Z" fill="#e2f0ed" />
    {step === 0 ? <>
      <g transform="rotate(-12 76 74)"><rect x="39" y="34" width="64" height="84" rx="8" fill="#fff" stroke="#006166" strokeWidth="2.5" /><path d="M52 34v84" stroke="#b6d5d0" strokeWidth="2" /><path d="M64 54h24M64 64h18" stroke="#006166" strokeWidth="3" strokeLinecap="round" /><path d="M68 85h16v16l-8-5-8 5Z" fill="#f4daa6" /></g>
      <g transform="rotate(10 143 78)"><rect x="107" y="51" width="72" height="62" rx="9" fill="#f4daa6" stroke="#006166" strokeWidth="2.5" /><path d="M107 72h72M137 52v20h13V52" stroke="#006166" strokeWidth="2.5" /><path d="M135 90h17" stroke="#006166" strokeWidth="3" strokeLinecap="round" /></g>
      <circle cx="177" cy="32" r="17" fill="#006166" /><path d="m170 32 5 5 9-10" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </> : step === 1 ? <>
      <g transform="rotate(-7 104 73)"><rect x="52" y="27" width="98" height="92" rx="9" fill="white" stroke="#006166" strokeWidth="2.5" /><rect x="76" y="20" width="49" height="16" rx="6" fill="#f4daa6" stroke="#006166" strokeWidth="2.5" /><path d="m67 57 4 4 7-8m-11 25 4 4 7-8m10-16h43M88 79h29M67 100h47" stroke="#006166" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></g>
      <path d="M179 74c0 18-22 41-22 41s-22-23-22-41a22 22 0 1 1 44 0Z" fill="#f4daa6" stroke="#006166" strokeWidth="2.5" /><circle cx="157" cy="74" r="8" fill="white" stroke="#006166" strokeWidth="2.5" />
    </> : <>
      <g transform="rotate(-10 91 73)"><rect x="36" y="34" width="103" height="80" rx="8" fill="white" stroke="#006166" strokeWidth="2.5" /><path d="m45 102 26-30 20 20 15-17 24 27Z" fill="#b6d5d0" /><circle cx="109" cy="56" r="10" fill="#f4daa6" /></g>
      <g transform="rotate(12 153 85)"><rect x="119" y="54" width="66" height="59" rx="12" fill="#f4daa6" stroke="#006166" strokeWidth="2.5" /><path d="m145 88-4 4a9 9 0 0 1-13-13l9-9a9 9 0 0 1 13 0m3 9 4-4a9 9 0 0 1 13 13l-9 9a9 9 0 0 1-13 0m-9-10 15-3" stroke="#006166" strokeWidth="3" strokeLinecap="round" /></g>
      <path d="m171 23 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#006166" />
    </>}
    <path d="M25 29v10m-5-5h10M194 97v8m-4-4h8" stroke="#83b7b0" strokeWidth="2.5" strokeLinecap="round" />
  </svg>;
}

export function ListingStepHeader({ step, headingRef, onBack, busy }: { step: number; headingRef: RefObject<HTMLHeadingElement | null>; onBack: (step: number) => void; busy: boolean }) {
  return <>
    <nav aria-label="Étapes de l’annonce"><ol className="listing-steps">{steps.map((item, index) => <li key={item.label} aria-current={index === step ? 'step' : undefined} className={index < step ? 'completed' : ''}>
      <button type="button" disabled={index >= step || busy} onClick={() => onBack(index)} aria-label={`${item.label}${index < step ? ' : revenir à cette étape' : ''}`}>
        <span aria-hidden="true">{index < step ? '✓' : index + 1}</span>{item.label}
      </button>
    </li>)}</ol></nav>
    <div className="listing-step-intro">
      <StepArt step={step} />
      <div><p className="listing-step-count">Étape {step + 1} sur 3</p><h2 ref={headingRef} tabIndex={-1}>{steps[step].title}</h2><p>{steps[step].description}</p></div>
    </div>
  </>;
}

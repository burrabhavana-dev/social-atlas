import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Landmark,
  ShieldCheck,
  Globe2,
  MapPin,
  Scale,
  ArrowRight,
  Target,
} from 'lucide-react';
import { SchoolNav } from '../components/SchoolNav';

const TREATY_STEPS = [
  {
    step: 1,
    title: '1. Proposed & Drafted',
    summary:
      'Countries spot a shared global problem (like safe air travel, ocean pollution, or child health) and draft a treaty inside a UN committee or specialized agency.',
    example: 'Example: ICAO sets universal air-traffic and passport standards.',
  },
  {
    step: 2,
    title: '2. Voted & Adopted',
    summary:
      'Member states debate and vote on the final text at the UN General Assembly or a treaty conference.',
    example: 'Example: 193 countries adopt the UN Convention on the Rights of the Child (1989).',
  },
  {
    step: 3,
    title: '3. Signed & Ratified',
    summary:
      'Signing shows support, but a country is legally bound only after its own Parliament or government ratifies (approves) the treaty at home.',
    example: 'Example: National legislatures ratify UNESCO heritage & climate agreements.',
  },
  {
    step: 4,
    title: '4. Followed & Enforced',
    summary:
      'Because there is no world police, rules work through mutual benefit, public reporting, ICJ court rulings, and—in peace crises—UNSC sanctions.',
    example: 'Example: Countries follow WHO health alerts because global travel depends on trust.',
  },
];

const UN_ORGANS = [
  {
    name: 'UN General Assembly (UNGA)',
    hq: 'New York, USA',
    members: '193 Member States',
    role: 'Main deliberative parliament where every member country has an equal 1-country, 1-vote voice.',
  },
  {
    name: 'UN Security Council (UNSC)',
    hq: 'New York, USA',
    members: '15 Members (5 Permanent + 10 Elected)',
    role: 'Maintains international peace; P5 (USA, UK, France, Russia, China) hold veto power and can authorize sanctions or peacekeeping.',
  },
  {
    name: 'International Court of Justice (ICJ)',
    hq: 'The Hague, Netherlands',
    members: '15 Judges (9-year terms)',
    role: 'Settles legal disputes between sovereign countries and gives advisory opinions on international law.',
  },
  {
    name: 'Economic & Social Council (ECOSOC)',
    hq: 'New York / Geneva',
    members: '54 Elected Members',
    role: 'Coordinates global development, education, health, and poverty-reduction work across UN agencies.',
  },
  {
    name: 'UN Secretariat',
    hq: 'New York, USA',
    members: 'Led by the Secretary-General',
    role: 'Carries out day-to-day UN administration, peacekeeping logistics, and research.',
  },
  {
    name: 'Trusteeship Council',
    hq: 'New York, USA',
    members: 'Suspended in 1994',
    role: 'Supervised trust territories as they transitioned to self-government (completed its mission in 1994).',
  },
];

const SPECIALIZED_AGENCIES = [
  {
    abbr: 'UNESCO',
    fullName: 'United Nations Educational, Scientific and Cultural Organization',
    founded: 1945,
    hq: 'Paris, France',
    description:
      'Promotes international cooperation in education, science, and culture. It protects natural and cultural World Heritage Sites around the globe and works to ensure every child has access to quality schooling.',
  },
  {
    abbr: 'UNICEF',
    fullName: 'United Nations Children’s Fund',
    founded: 1946,
    hq: 'New York, USA',
    description:
      'Defends children’s rights and provides life-saving aid—clean drinking water, childhood vaccines, nutrition, and emergency classrooms—to vulnerable children in over 190 countries and territories.',
  },
  {
    abbr: 'WHO',
    fullName: 'World Health Organization',
    founded: 1948,
    hq: 'Geneva, Switzerland',
    description:
      'Leads global public health coordination. WHO tracks disease outbreaks, sets international safety standards for medicines and vaccines, and helps countries strengthen hospitals and sanitation.',
  },
  {
    abbr: 'FAO',
    fullName: 'Food and Agriculture Organization',
    founded: 1945,
    hq: 'Rome, Italy',
    description:
      'Works to defeat hunger and improve nutrition worldwide. It helps farmers adopt sustainable agriculture, monitors global grain supplies, and supports rural communities during droughts or crop failures.',
  },
  {
    abbr: 'UNEP',
    fullName: 'United Nations Environment Programme',
    founded: 1972,
    hq: 'Nairobi, Kenya',
    description:
      'The UN’s leading voice on the environment. UNEP helps nations negotiate treaties on biodiversity, plastic pollution, and ozone protection (such as the Montreal Protocol) and tracks global climate goals.',
  },
  {
    abbr: 'ICAO',
    fullName: 'International Civil Aviation Organization',
    founded: 1944,
    hq: 'Montreal, Canada',
    description:
      'Sets the shared global rules that make international air travel safe and seamless—including airport codes, air-traffic radio standards, pilot licensing, and machine-readable passport formats.',
  },
  {
    abbr: 'ILO',
    fullName: 'International Labour Organization',
    founded: 1919,
    hq: 'Geneva, Switzerland',
    description:
      'Brings together governments, employers, and workers to set fair workplace standards—fighting child labour, promoting safe working conditions, and protecting equal pay and social security.',
  },
  {
    abbr: 'UNHCR',
    fullName: 'United Nations High Commissioner for Refugees',
    founded: 1950,
    hq: 'Geneva, Switzerland',
    description:
      'Protects people forced to flee war, persecution, or conflict. UNHCR provides emergency shelter, food, legal protection, and safe resettlement support for refugees and displaced families worldwide.',
  },
];

export function UnHub() {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors">
      <SchoolNav />

      <main className="max-w-5xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Hero Banner */}
        <section className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap items-center gap-2 text-emerald-100 text-xs font-bold uppercase tracking-wider">
            <Landmark className="w-4 h-4" /> Founded 24 October 1945 • 193 Member Countries
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-2">
            United Nations & How Global Rules Work
          </h1>
          <p className="text-emerald-100 mt-2 max-w-2xl text-sm sm:text-base leading-relaxed">
            There is no single world government—instead, sovereign countries voluntarily sign
            charters and treaties to cooperate on peace, aviation, health, heritage, and trade.
          </p>
        </section>

        {/* Interactive 4-Step Treaty / Global Rules Flow */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              How a Global Rule / Treaty Becomes Binding
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Click each step to explore
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TREATY_STEPS.map((item, idx) => (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(idx)}
                className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between ${
                  activeStep === idx
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                }`}
              >
                <span className="text-xs font-bold">{item.title}</span>
                {idx < 3 && <ArrowRight className="w-3.5 h-3.5 opacity-60 hidden sm:inline" />}
              </button>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-1.5">
            <div className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
              {TREATY_STEPS[activeStep].title}
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {TREATY_STEPS[activeStep].summary}
            </p>
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 pt-1">
              {TREATY_STEPS[activeStep].example}
            </div>
          </div>
        </section>

        {/* 6 Main Organs */}
        <section>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> The 6 Main
            Organs of the UN
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {UN_ORGANS.map((organ) => (
              <div
                key={organ.name}
                className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col justify-between"
              >
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm">{organ.name}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {organ.role}
                  </p>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-rose-500" /> {organ.hq}
                  </span>
                  <span className="text-emerald-600 dark:text-emerald-400">{organ.members}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Detailed Specialized Agencies & Global HQ Cities */}
        <section>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Key Specialized
            Agencies Explained
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SPECIALIZED_AGENCIES.map((ag) => (
              <div
                key={ag.abbr}
                className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-lg font-extrabold text-emerald-700 dark:text-emerald-400">
                      {ag.abbr}
                    </span>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        Est. {ag.founded}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {ag.hq}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">
                    {ag.fullName}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                    {ag.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Direct Link to UN Quiz */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-600 dark:text-emerald-400" /> Ready to test your
              UN knowledge?
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Play Solo, Couple, or Group mode on the United Nations & Global Rules quiz!
            </p>
          </div>
          <Link
            to="/school/quiz?topic=un_rules"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 shadow-sm transition-colors"
          >
            Take UN Quiz <ArrowRight className="w-4 h-4" />
          </Link>
        </section>
      </main>
    </div>
  );
}

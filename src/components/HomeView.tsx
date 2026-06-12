import React from 'react';
import { MapPin, Search, ArrowRight, ShieldCheck, Sparkles, Building, Home, Warehouse, HelpCircle, GraduationCap, School, HeartPulse, Moon } from 'lucide-react';
import { ParkingType } from '../types';

interface HomeViewProps {
  setCurrentTab: (tab: string) => void;
  setInitialFilterType: (type: 'All' | ParkingType) => void;
  setInitialSearch: (search: string) => void;
  locationsCount: number;
}

export default function HomeView({ setCurrentTab, setInitialFilterType, setInitialSearch, locationsCount }: HomeViewProps) {
  const handleQuickSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const searchQuery = formData.get('home-search') as string;
    setInitialSearch(searchQuery);
    setCurrentTab('map');
  };

  const handleCategoryClick = (category: ParkingType) => {
    setInitialFilterType(category);
    setCurrentTab('map');
  };

  const categoriesList: { type: ParkingType; label: string; count: string; desc: string; icon: React.ReactNode; color: string }[] = [
    {
      type: 'Residential',
      label: 'Residential Societies',
      count: '9 locations',
      desc: 'Shared slots from housing societies & apartments in Ghatkopar East/West.',
      icon: <Home className="w-5 h-5 text-natural-accent" />,
      color: 'bg-natural-cream/80 border-natural-border hover:border-natural-accent/40'
    },
    {
      type: 'Commercial',
      label: 'Office & Office Complexes',
      count: '5 locations',
      desc: 'Unused corporate bays during weekends and off-peak evening hours.',
      icon: <Building className="w-5 h-5 text-natural-olive" />,
      color: 'bg-[#F4F3ED] border-natural-border hover:border-natural-olive/40'
    },
    {
      type: 'Mall',
      label: 'Shopping Malls',
      count: '2 locations',
      desc: 'Basement plazas with high utility rates and top security measures.',
      icon: <Warehouse className="w-5 h-5 text-natural-accent" />,
      color: 'bg-[#FCFBF8] border-natural-border hover:border-natural-accent/40'
    },
    {
      type: 'Hotel',
      label: 'Hotels & Lodges',
      count: '2 locations',
      desc: 'Valet-backed secure ground holdings offering premium reservations.',
      icon: <Moon className="w-5 h-5 text-natural-terracotta" />,
      color: 'bg-[#FAF9F5] border-natural-border hover:border-natural-terracotta/40'
    },
    {
      type: 'School/College',
      label: 'Schools & Colleges',
      count: '3 locations',
      desc: 'Open playgrounds and campus slots during holidays & non-class hours.',
      icon: <GraduationCap className="w-5 h-5 text-natural-accent" />,
      color: 'bg-natural-cream/80 border-natural-border hover:border-natural-accent/40'
    },
    {
      type: 'Hospital',
      label: 'Hospital Wings',
      count: '3 locations',
      desc: 'Dedicated visitor slots close to critical transport and medical hubs.',
      icon: <HeartPulse className="w-5 h-5 text-natural-terracotta" />,
      color: 'bg-[#FAF9F5] border-natural-border hover:border-natural-terracotta/40'
    },
    {
      type: 'Religious',
      label: 'Religious Institutions',
      count: '3 locations',
      desc: 'Temple & Trust open secure lots offering budget friendly parking hours.',
      icon: <School className="w-5 h-5 text-natural-olive" />,
      color: 'bg-[#F4F3ED] border-natural-border hover:border-natural-olive/40'
    },
    {
      type: 'Vacant Plot',
      label: 'Vacant Plots',
      count: '4 locations',
      desc: 'Gated, securely-fenced lots operated by BMC or private caretakers.',
      icon: <Warehouse className="w-5 h-5 text-natural-accent" />,
      color: 'bg-[#FCFBF8] border-natural-border hover:border-natural-accent/40'
    }
  ];

  return (
    <div className="space-y-12 pb-16 animate-in fade-in duration-350 text-natural-dark" id="home-view">
      {/* 1. Hero Block */}
      <section className="relative px-6 sm:px-8 py-16 lg:py-24 bg-gradient-to-br from-natural-dark to-[#1d221f] text-white rounded-[24px] overflow-hidden shadow-xl border border-natural-border/10">
        <div className="absolute top-0 right-0 w-96 h-96 bg-natural-accent rounded-full filter blur-3xl opacity-15 transform translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-natural-accent hover:bg-natural-accent-hover rounded-full filter blur-3xl opacity-10 transform -translate-x-1/4 translate-y-1/4"></div>

        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-natural-accent/30 border border-natural-accent/50 text-natural-cream text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-natural-cream" />
            Empowering Ghatkopar's Smart Mobility
          </div>
          
          <h1 className="font-sans font-bold text-4xl sm:text-6xl text-white tracking-tight leading-tight">
            Connecting Drivers with <br/>
            <span className="italic font-serif text-[#E8E4D9]">
              Underutilized Parking Spaces
            </span>
          </h1>
          
          <p className="text-base sm:text-lg text-natural-cream/80 max-w-2xl mx-auto font-sans leading-relaxed font-light">
            ParkPilot turns vacant driveways, business lots, malls, schools, and private plots in Ghatkopar into a decentralized parking network. Save up to 40% on parking fees with real-time digital reservations!
          </p>

          {/* Search Box */}
          <div className="pt-4 max-w-xl mx-auto">
            <form onSubmit={handleQuickSearch} className="flex flex-col sm:flex-row items-stretch gap-2 bg-white p-2 rounded-2xl shadow-xl border border-natural-border" id="search-form-home">
              <div className="flex-1 flex items-center px-3 gap-2">
                <Search className="w-5 h-5 text-natural-muted flex-shrink-0" />
                <input
                  type="text"
                  name="home-search"
                  className="w-full bg-transparent border-0 focus:outline-none focus:ring-0 text-natural-dark text-sm placeholder:text-natural-muted py-2.5"
                  placeholder="Where are you going? (e.g. LBS Marg, Station, Garodia)"
                  id="home-search-input"
                />
              </div>
              <button
                type="submit"
                className="bg-natural-accent hover:bg-natural-accent-hover text-white font-semibold text-sm px-6 py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-md"
                id="search-btn-home"
              >
                Find Spaces
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 text-center max-w-3xl mx-auto border-t border-white/10">
            <div>
              <span className="block text-2xl sm:text-3xl font-bold text-[#E8E4D9] font-mono">{locationsCount}</span>
              <span className="text-[11px] uppercase tracking-wider text-natural-cream/70 font-semibold font-sans">Active Spaces</span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-bold text-[#E8E4D9] font-mono">₹25/hr</span>
              <span className="text-[11px] uppercase tracking-wider text-natural-cream/70 font-semibold font-sans">Starting Rate</span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-bold text-[#E8E4D9] font-mono">100%</span>
              <span className="text-[11px] uppercase tracking-wider text-natural-cream/70 font-semibold font-sans">Verified Hosts</span>
            </div>
            <div>
              <span className="block text-2xl sm:text-3xl font-bold text-[#E8E4D9] font-mono">750+</span>
              <span className="text-[11px] uppercase tracking-wider text-natural-cream/70 font-semibold font-sans">Active Bookings</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Interactive Map Shortcut Trigger */}
      <section className="space-y-6" id="bento-categories">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
          <div>
            <h2 className="text-2xl font-bold text-natural-dark font-sans tracking-tight">Explore Underutilized Space Types</h2>
            <p className="text-sm text-natural-muted">Every single unutilized space in Ghatkopar is now a live parking node. Click to locate them instantly on the interactive map.</p>
          </div>
          <button
            onClick={() => {
              setInitialFilterType('All');
              setCurrentTab('map');
            }}
            className="text-xs font-bold text-natural-accent hover:text-natural-accent-hover flex items-center gap-1 transition-all"
          >
            See All Locations
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categoriesList.map((cat) => (
            <div
              key={cat.type}
              onClick={() => handleCategoryClick(cat.type)}
              className="p-5 rounded-2xl border cursor-pointer transition-all hover:scale-[1.02] hover:shadow-md bg-white/75 hover:bg-white border-natural-border hover:border-natural-accent flex flex-col justify-between group"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-xl bg-natural-cream border border-natural-border flex items-center justify-center shadow-xs">
                  {React.cloneElement(cat.icon as React.ReactElement, { className: 'w-5 h-5 text-natural-accent' })}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-natural-dark transition-colors group-hover:text-natural-accent">{cat.label}</h3>
                  <p className="text-xs text-natural-muted mt-1 leading-relaxed">{cat.desc}</p>
                </div>
              </div>
              <div className="flex justify-between items-center mt-5 pt-3 border-t border-natural-border/40">
                <span className="text-[10px] font-bold text-natural-accent tracking-wider uppercase">{cat.count}</span>
                <span className="text-xs text-natural-accent opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 font-semibold">
                  Map
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. High Fidelity Dual Segment: Driver Perks & Owner Benefits */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-natural-cream/50 p-6 sm:p-8 rounded-[24px] border border-natural-border" id="dual-perks">
        <div className="bg-white p-6 sm:p-8 rounded-[24px] border border-natural-border flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-natural-cream border border-natural-border flex items-center justify-center text-natural-accent">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-natural-dark">For Blocked Drivers</h3>
            <p className="text-sm text-natural-muted leading-relaxed">
              Tired of crawling through LBS Road traffic only to find mall basements full? Search and pre-book parking spaces right next to your destination—whether it's inside a gated housing society in Garodia Nagar, a quiet hotel courtyard, or a secure vacant plot.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-natural-dark">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-natural-accent flex-shrink-0" />
                Guaranteed slot waiting for your arrival
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-natural-accent flex-shrink-0" />
                Up to 40% cheaper than commercial mall rates
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-natural-accent flex-shrink-0" />
                Seamless UPI mock payments & automatic navigation
              </li>
            </ul>
          </div>
          <button
            onClick={() => {
              setInitialFilterType('All');
              setCurrentTab('map');
            }}
            className="w-full mt-8 bg-natural-accent hover:bg-natural-accent-hover text-white font-bold text-sm py-3 px-4 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
          >
            Find a Parking Bay
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-white p-6 sm:p-8 rounded-[24px] border border-natural-border flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-natural-cream border border-natural-border flex items-center justify-center text-natural-accent">
              <Warehouse className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-natural-dark">For Property Owners & Trusts</h3>
            <p className="text-sm text-natural-muted leading-relaxed">
              Got empty parking spaces in your society? Is your school campus empty during weekends? Does your shop have a driveway that triggers zero passive value? Join ParkPilot and start monetizing underutilized space in Mumbai.
            </p>
            <ul className="space-y-2.5 pt-2 text-sm text-natural-dark">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-natural-olive flex-shrink-0" />
                Decide your own hours, pricing, and rules
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-natural-olive flex-shrink-0" />
                Automatic guest verification & vehicle logging
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-natural-olive flex-shrink-0" />
                Withdraw passive earnings instantly to your bank account
              </li>
            </ul>
          </div>
          <button
            onClick={() => setCurrentTab('owner')}
            className="w-full mt-8 bg-natural-dark hover:bg-natural-dark/90 text-white font-bold text-sm py-3 px-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            List Your Empty Space
            <ArrowRight className="w-4 h-4 text-natural-border" />
          </button>
        </div>
      </section>

      {/* 4. Realistic App Workflow / Timeline */}
      <section className="text-center py-6 space-y-8" id="how-it-works">
        <div className="max-w-xl mx-auto space-y-2">
          <h2 className="text-xl font-bold text-natural-dark font-sans">Three Simple Steps</h2>
          <p className="text-xs text-natural-muted">Connecting Ghatkopar's spots with commuters in real-time takes less than 30 seconds</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left max-w-4xl mx-auto">
          <div className="bg-white/80 p-5 rounded-[24px] border border-natural-border flex gap-4">
            <div className="w-8 h-8 rounded-full bg-natural-accent/10 flex items-center justify-center font-bold text-sm text-natural-accent flex-shrink-0">
              1
            </div>
            <div>
              <h4 className="font-bold text-sm text-natural-dark">Pinpoint & Reserve</h4>
              <p className="text-xs text-natural-muted mt-1 leading-relaxed">
                Filter by rate, type or area on our high-fidelity map and lock down your preferred reserved space.
              </p>
            </div>
          </div>
          <div className="bg-white/80 p-5 rounded-[24px] border border-natural-border flex gap-4">
            <div className="w-8 h-8 rounded-full bg-natural-accent/10 flex items-center justify-center font-bold text-sm text-natural-accent flex-shrink-0">
              2
            </div>
            <div>
              <h4 className="font-bold text-sm text-natural-dark">Secure Prepay</h4>
              <p className="text-xs text-natural-muted mt-1 leading-relaxed">
                Fund secure transactions with our virtual wallet, generating immediate access passes & secure directions.
              </p>
            </div>
          </div>
          <div className="bg-white/80 p-5 rounded-[24px] border border-natural-border flex gap-4">
            <div className="w-8 h-8 rounded-full bg-natural-accent/10 flex items-center justify-center font-bold text-sm text-natural-accent flex-shrink-0">
              3
            </div>
            <div>
              <h4 className="font-bold text-sm text-natural-dark">Arrive & Park</h4>
              <p className="text-xs text-natural-muted mt-1 leading-relaxed">
                Show the digital pass with QR code to the on-site security guard, parking manager, or caretaker seamlessly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

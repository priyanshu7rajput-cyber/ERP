'use client';

import React, { useState } from 'react';
import {
  Search,
  ChevronDown,
  ChevronUp,
  Trash2,
  Save,
  Plus,
  Calendar,
  Upload,
  Check,
  Users,
  UserCheck,
} from 'lucide-react';

interface PlayerMember {
  id: string;
  number: string;
  name: string;
  position: 'Goalkeepers' | 'Centre-back' | 'Defender/wing-back';
  avatarUrl: string;
  team: string;
  marketValue: string;
  agentFee: string;
}

export default function UserProfileContractsView() {
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>('p-2'); // Robert Sánchez
  const [activeTab, setActiveTab] = useState<string>('Overview');
  const [isFromDropdownOpen, setIsFromDropdownOpen] = useState<boolean>(true);
  const [fromSearch, setFromSearch] = useState<string>('C');
  const [selectedFromClub, setSelectedFromClub] = useState<string>('Charlton Athletic F.C.');
  const [isMobileRosterExpanded, setIsMobileRosterExpanded] = useState<boolean>(false);

  const roster: PlayerMember[] = [
    {
      id: 'p-1',
      number: 'Number 1',
      name: 'Domingos De Sousa Coutinho...',
      position: 'Goalkeepers',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '12,500,000 €',
      agentFee: '12,500,000 €',
    },
    {
      id: 'p-2',
      number: 'Number 2',
      name: 'Robert Sánchez',
      position: 'Goalkeepers',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80',
      team: 'Chelsea Football Club',
      marketValue: '48,209,087 €',
      agentFee: '48,209,087 €',
    },
    {
      id: 'p-3',
      number: 'Number 28',
      name: 'Djordje Petrovic',
      position: 'Goalkeepers',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '20,000,000 €',
      agentFee: '20,000,000 €',
    },
    {
      id: 'p-4',
      number: 'Number 11',
      name: 'Zlatan Ibrahimović',
      position: 'Goalkeepers',
      avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '35,000,000 €',
      agentFee: '35,000,000 €',
    },
    {
      id: 'p-5',
      number: 'Number 13',
      name: 'Lucas Bergström',
      position: 'Goalkeepers',
      avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '5,000,000 €',
      agentFee: '5,000,000 €',
    },
    {
      id: 'p-6',
      number: 'Number 5',
      name: 'Benoit Badiashile',
      position: 'Centre-back',
      avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '38,000,000 €',
      agentFee: '38,000,000 €',
    },
    {
      id: 'p-7',
      number: 'Number 6',
      name: 'Seydou Keita Ousmane Maiga',
      position: 'Centre-back',
      avatarUrl: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '28,000,000 €',
      agentFee: '28,000,000 €',
    },
    {
      id: 'p-8',
      number: 'Number 4',
      name: 'Thiago Silva',
      position: 'Centre-back',
      avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '15,000,000 €',
      agentFee: '15,000,000 €',
    },
    {
      id: 'p-9',
      number: 'Number 14',
      name: 'Trevoh Chalobah',
      position: 'Centre-back',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '22,000,000 €',
      agentFee: '22,000,000 €',
    },
    {
      id: 'p-10',
      number: 'Number 3',
      name: 'Marc Cucurella',
      position: 'Defender/wing-back',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      team: 'Chelsea FC',
      marketValue: '32,000,000 €',
      agentFee: '32,000,000 €',
    },
  ];

  const clubsList = [
    { name: 'Cardiff City F.C.', flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿' },
    { name: 'Cascadia', flag: '🇺🇸' },
    { name: 'Charlton Athletic F.C.', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
    { name: 'Chelsea', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿' },
  ];

  const selectedPlayer = roster.find((p) => p.id === selectedPlayerId) || roster[1];

  const subNavTabs = [
    'Overview',
    'Employment',
    'Contact',
    'Transfer',
    'Immage Rights',
    'Agent',
  ];

  return (
    <div className="w-full select-none font-sans min-w-0">
      {/* Mobile-only collapsible header bar allowing quick player selection on small screens */}
      <div className="md:hidden mb-3 bg-[#16171d] text-white rounded-2xl p-3 border border-white/10 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20 shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selectedPlayer.avatarUrl}
                alt={selectedPlayer.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="text-[10px] text-slate-400 font-medium">Selected Player</div>
              <div className="text-xs font-bold text-white truncate">{selectedPlayer.name}</div>
            </div>
          </div>

          <button
            onClick={() => setIsMobileRosterExpanded(!isMobileRosterExpanded)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition-all shrink-0"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Roster ({roster.length})</span>
            {isMobileRosterExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Mobile quick avatar strip */}
        <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-white/10 overflow-x-auto scrollbar-none pb-1">
          {roster.map((p) => {
            const isCurrent = p.id === selectedPlayerId;
            return (
              <button
                key={p.id}
                onClick={() => setSelectedPlayerId(p.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold shrink-0 transition-all ${
                  isCurrent
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <div className="w-4 h-4 rounded-full overflow-hidden shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <span className="truncate max-w-[90px]">{p.name.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>

        {/* Mobile Expanded Roster Accordion */}
        {isMobileRosterExpanded && (
          <div className="mt-3 pt-3 border-t border-white/10 max-h-60 overflow-y-auto space-y-1 scrollbar-none animate-in fade-in">
            {roster.map((p) => {
              const isCurrent = p.id === selectedPlayerId;
              return (
                <div
                  key={p.id}
                  onClick={() => {
                    setSelectedPlayerId(p.id);
                    setIsMobileRosterExpanded(false);
                  }}
                  className={`flex items-center justify-between p-2 rounded-xl text-xs cursor-pointer ${
                    isCurrent ? 'bg-white text-slate-950 font-bold' : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2 truncate">
                    <div className="w-6 h-6 rounded-full overflow-hidden shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.avatarUrl} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="truncate">{p.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 ml-2">{p.marketValue}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Split Layout Container */}
      <div className="w-full flex flex-col md:flex-row rounded-[24px] sm:rounded-[32px] overflow-hidden shadow-2xl border border-slate-200/50 bg-[#16171d] min-w-0">
        {/* ============================================================== */}
        {/* 1. LEFT DARK SIDEBAR (Team Selector & Player Roster)          */}
        {/* Visible on md+ screens; on mobile, managed by the header bar   */}
        {/* ============================================================== */}
        <div className="hidden md:flex md:w-64 lg:w-72 xl:w-80 bg-[#16171d] p-4 lg:p-5 text-white flex-col justify-between shrink-0 border-r border-white/5">
          <div className="min-w-0">
            {/* Team Dropdown Selector */}
            <div className="mb-4">
              <span className="text-[11px] font-semibold text-slate-400 block mb-1">Your teams</span>
              <div className="flex items-center justify-between p-2.5 rounded-2xl bg-[#20222a] border border-white/5 cursor-pointer hover:bg-[#252833] transition-colors shadow-inner">
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Chelsea Crest Logo */}
                  <div className="w-6 h-6 rounded-full bg-[#034694] flex items-center justify-center font-black text-[9px] text-white shrink-0 border border-white/20">
                    CFC
                  </div>
                  <span className="text-xs font-bold text-white truncate">
                    Chelsea Football Club
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>
            </div>

            {/* Search Box */}
            <div className="relative mb-5">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search"
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#20222a] border border-white/5 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Player Roster Sections */}
            <div className="space-y-4 max-h-[480px] lg:max-h-[520px] overflow-y-auto pr-1 scrollbar-none">
              {/* Group 1: Goalkeepers */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
                  Goalkeepers
                </div>
                <div className="space-y-1">
                  {roster
                    .filter((p) => p.position === 'Goalkeepers')
                    .map((p) => {
                      const isActive = selectedPlayerId === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => setSelectedPlayerId(p.id)}
                          className={`flex items-center gap-2.5 p-2 rounded-2xl cursor-pointer transition-all ${
                            isActive
                              ? 'bg-white text-slate-900 shadow-md font-bold'
                              : 'hover:bg-white/5 text-slate-300 font-medium'
                          }`}
                        >
                          <div className="w-7 h-7 rounded-full bg-slate-300 overflow-hidden shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.avatarUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="text-xs truncate">{p.name}</span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Group 2: Centre-back */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
                  Centre-back
                </div>
                <div className="space-y-1">
                  {roster
                    .filter((p) => p.position === 'Centre-back')
                    .map((p) => {
                      const isActive = selectedPlayerId === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => setSelectedPlayerId(p.id)}
                          className={`flex items-center gap-2.5 p-2 rounded-2xl cursor-pointer transition-all ${
                            isActive
                              ? 'bg-white text-slate-900 shadow-md font-bold'
                              : 'hover:bg-white/5 text-slate-300 font-medium'
                          }`}
                        >
                          <div className="w-7 h-7 rounded-full bg-slate-300 overflow-hidden shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.avatarUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="text-xs truncate">{p.name}</span>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Group 3: Defender/wing-back */}
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 px-1">
                  Defender/wing-back
                </div>
                <div className="space-y-1">
                  {roster
                    .filter((p) => p.position === 'Defender/wing-back')
                    .map((p) => {
                      const isActive = selectedPlayerId === p.id;
                      return (
                        <div
                          key={p.id}
                          onClick={() => setSelectedPlayerId(p.id)}
                          className={`flex items-center gap-2.5 p-2 rounded-2xl cursor-pointer transition-all ${
                            isActive
                              ? 'bg-white text-slate-900 shadow-md font-bold'
                              : 'hover:bg-white/5 text-slate-300 font-medium'
                          }`}
                        >
                          <div className="w-7 h-7 rounded-full bg-slate-300 overflow-hidden shrink-0">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={p.avatarUrl}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <span className="text-xs truncate">{p.name}</span>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Upload Contract Pill Button */}
          <div className="pt-4 border-t border-white/5 mt-4">
            <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-[#20222a] hover:bg-[#282a35] text-slate-200 text-xs font-bold transition-all cursor-pointer border border-white/5 active:scale-98">
              <Upload className="w-3.5 h-3.5" />
              <span>Upload contract</span>
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. RIGHT LIGHT PISTACHIO CANVAS (Contract & Financial Details) */}
        {/* ============================================================== */}
        <div className="flex-1 bg-[#eff4ef] p-3.5 sm:p-5 md:p-6 lg:p-8 flex flex-col justify-between overflow-y-auto min-w-0">
          <div className="space-y-4 sm:space-y-5 min-w-0">
            {/* Top Profile Header Row */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 min-w-0">
              {/* Player Avatar & Identity */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full sm:w-auto">
                <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-slate-300 overflow-hidden shadow-lg border-2 border-white shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedPlayer.avatarUrl}
                    alt={selectedPlayer.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="text-[10px] sm:text-[11px] font-semibold text-slate-400">
                    {selectedPlayer.number}
                  </div>
                  <h2 className="text-lg sm:text-2xl md:text-3xl font-[900] text-slate-900 tracking-tight leading-tight truncate">
                    {selectedPlayer.name}
                  </h2>

                  {/* Financial Currency Badges */}
                  <div className="flex items-center gap-2 sm:gap-3 mt-1.5 flex-wrap">
                    <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold font-mono text-emerald-600 bg-white/90 px-2 sm:px-2.5 py-0.5 rounded-full border border-emerald-100 shadow-2xs whitespace-nowrap">
                      <span className="w-3.5 h-3.5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[8px]">
                        $
                      </span>
                      <span>{selectedPlayer.marketValue}</span>
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] sm:text-xs font-bold font-mono text-blue-600 bg-white/90 px-2 sm:px-2.5 py-0.5 rounded-full border border-blue-100 shadow-2xs whitespace-nowrap">
                      <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center text-[8px]">
                        €
                      </span>
                      <span>{selectedPlayer.agentFee}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Delete & Save */}
              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold shadow-xs transition-all cursor-pointer">
                  <Trash2 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Delete</span>
                </button>

                <button className="flex items-center gap-1.5 px-4 sm:px-4.5 py-1.5 sm:py-2 rounded-2xl bg-black hover:bg-slate-900 text-white text-xs font-bold shadow-md transition-all cursor-pointer active:scale-95">
                  <Save className="w-3.5 h-3.5" />
                  <span>Save</span>
                </button>
              </div>
            </div>

            {/* Sub-Navigation Tabs Row */}
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-1 gap-2 min-w-0">
              <div className="flex items-center gap-3 sm:gap-6 overflow-x-auto scrollbar-none py-1 min-w-0">
                {subNavTabs.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      className={`text-xs font-bold transition-colors cursor-pointer relative py-2 whitespace-nowrap shrink-0 ${
                        isActive ? 'text-slate-900 font-extrabold' : 'text-slate-400 hover:text-slate-600'
                      }`}
                    >
                      {tab}
                      {isActive && (
                        <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-slate-900 rounded-full" />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5 text-slate-400 shrink-0">
                <button
                  title="Add clause"
                  className="w-7 h-7 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:text-slate-900 cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <button
                  title="Personnel info"
                  className="w-7 h-7 rounded-xl bg-white border border-slate-200 flex items-center justify-center hover:text-slate-900 cursor-pointer shadow-2xs"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* ========================================================== */}
            {/* CARD 1: Main Information (Club Transfer & Dates)           */}
            {/* ========================================================== */}
            <div className="bg-white rounded-[20px] sm:rounded-[24px] p-3.5 sm:p-5 md:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-slate-100 min-w-0">
              <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2.5 sm:mb-3">
                Main Information
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                {/* From Dropdown Box */}
                <div className="relative">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">From</label>
                  <div
                    onClick={() => setIsFromDropdownOpen(!isFromDropdownOpen)}
                    className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:border-slate-300 transition-colors"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-xs font-bold text-slate-900">{fromSearch}</span>
                      <span className="w-0.5 h-4 bg-slate-400 animate-pulse" />
                    </div>
                    {isFromDropdownOpen ? (
                      <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    )}
                  </div>

                  {/* Dropdown Options List */}
                  {isFromDropdownOpen && (
                    <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-slate-200 p-2 z-30 animate-in fade-in zoom-in-95">
                      <div className="space-y-1">
                        {clubsList.map((club) => {
                          const isSelected = selectedFromClub === club.name;
                          return (
                            <div
                              key={club.name}
                              onClick={() => {
                                setSelectedFromClub(club.name);
                                setFromSearch(club.name);
                                setIsFromDropdownOpen(false);
                              }}
                              className={`flex items-center justify-between p-2 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
                                isSelected
                                  ? 'bg-slate-100 text-slate-950 font-black'
                                  : 'hover:bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 truncate">
                                <span className="text-sm shrink-0">{club.flag}</span>
                                <span className="truncate">{club.name}</span>
                              </div>
                              {isSelected && <Check className="w-3.5 h-3.5 text-slate-900 shrink-0 ml-1" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                {/* To Dropdown Box */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">To</label>
                  <div className="flex items-center justify-between p-2.5 sm:p-3 rounded-2xl bg-slate-50 border border-slate-200/80 cursor-pointer hover:border-slate-300 transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Everton Crest */}
                      <div className="w-5 h-5 rounded-md bg-[#003399] flex items-center justify-center font-black text-[9px] text-white shrink-0">
                        EFC
                      </div>
                      <span className="text-xs font-bold text-slate-900 truncate">Everton FC</span>
                    </div>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  </div>
                </div>
              </div>

              {/* Dates Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mt-3 sm:mt-4">
                {/* Start Date */}
                <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">Start Date</span>
                    <span className="text-xs font-bold text-slate-900 font-mono">15 Aug 2025</span>
                  </div>
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                </div>

                {/* End Date */}
                <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">End Date</span>
                    <span className="text-xs font-bold text-slate-900 font-mono">15 Aug 2028</span>
                  </div>
                  <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                </div>
              </div>
            </div>

            {/* ========================================================== */}
            {/* CARD 2: Fee Information (Bi-Directional Bar Chart)         */}
            {/* ========================================================== */}
            <div className="bg-white rounded-[20px] sm:rounded-[24px] p-3.5 sm:p-5 md:p-6 shadow-[0_4px_24px_rgba(0,0,0,0.02)] border border-slate-100 min-w-0">
              <div className="text-[10px] sm:text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                Fee Information
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <h3 className="text-sm font-[800] text-slate-900">Schedule</h3>

                {/* Legend */}
                <div className="flex items-center gap-3 sm:gap-4 text-[11px] sm:text-xs font-semibold text-slate-600 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#1b7a43]" />
                    <span>Fixed Payment</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#0088cc]" />
                    <span>Bonus Payment</span>
                  </div>
                </div>
              </div>

              {/* Bi-Directional Financial Bar Chart with Left Y-Axis labels and Full Responsive Scaling */}
              <div className="overflow-x-auto pb-2 scrollbar-none min-w-0">
                <div className="relative pt-10 pb-4 min-w-[440px] sm:min-w-[480px] md:min-w-0 w-full">
                  {/* Left Y-Axis Values */}
                  <div className="absolute left-0 top-12 bottom-8 flex flex-col justify-between text-[9px] font-mono text-slate-400 pointer-events-none select-none">
                    <span>120M</span>
                    <span>115M</span>
                    <span>110M</span>
                    <span>100M</span>
                  </div>

                  {/* Chart Canvas with Left Margin for Y-Axis */}
                  <div className="ml-8 relative">
                    {/* Dotted Center Baseline */}
                    <div className="w-full border-b border-dashed border-slate-300 absolute top-[88px] left-0 right-0 z-0" />

                    {/* Bars Grid (6 Columns) */}
                    <div className="grid grid-cols-6 gap-1.5 sm:gap-3 md:gap-4 items-center text-center relative z-10">
                      {/* 1. Nov-Dec (Above Baseline) */}
                      <div className="flex flex-col items-center">
                        <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-20 mb-3">
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#1b7a43] rounded-t-lg h-14" />
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#0088cc] rounded-t-lg h-9" />
                        </div>
                        {/* Space for baseline */}
                        <div className="h-6" />
                        <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap mt-1">
                          Nov-Dec
                        </span>
                      </div>

                      {/* 2. Jan-Feb (Below Baseline) */}
                      <div className="flex flex-col items-center">
                        <div className="h-6" />
                        <div className="flex items-start justify-center gap-1 sm:gap-1.5 h-20 mt-3">
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#1b7a43] rounded-b-lg h-14" />
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#0088cc] rounded-b-lg h-6" />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap mt-1">
                          Jan-Feb
                        </span>
                      </div>

                      {/* 3. Mar-Apr (Active Highlight Bar with Floating Tooltip) */}
                      <div className="flex flex-col items-center relative">
                        {/* Tooltip on Mar-Apr Peak */}
                        <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none">
                          <div className="bg-black text-white px-2.5 py-1 rounded-xl text-center shadow-lg whitespace-nowrap">
                            <div className="text-[11px] sm:text-xs font-black font-mono">108M €</div>
                            <div className="text-[8px] sm:text-[9px] text-slate-400 font-medium leading-none">
                              Chelsea Payment
                            </div>
                          </div>
                          <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-black" />
                        </div>

                        <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-20 mb-3">
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#1b7a43] rounded-t-lg h-10 shadow-xs" />
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#0088cc] rounded-t-lg h-16 shadow-xs" />
                        </div>
                        {/* Space for baseline */}
                        <div className="h-6" />
                        <span className="text-[10px] font-bold text-slate-900 whitespace-nowrap mt-1">
                          Mar-Apr
                        </span>
                      </div>

                      {/* 4. May-Jun (Above Baseline) */}
                      <div className="flex flex-col items-center">
                        <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-20 mb-3">
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#1b7a43] rounded-t-lg h-10" />
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#0088cc] rounded-t-lg h-14" />
                        </div>
                        {/* Space for baseline */}
                        <div className="h-6" />
                        <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap mt-1">
                          May-Jun
                        </span>
                      </div>

                      {/* 5. Jul-Aug (Above Baseline) */}
                      <div className="flex flex-col items-center">
                        <div className="flex items-end justify-center gap-1 sm:gap-1.5 h-20 mb-3">
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#1b7a43] rounded-t-lg h-4" />
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#0088cc] rounded-t-lg h-10" />
                        </div>
                        {/* Space for baseline */}
                        <div className="h-6" />
                        <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap mt-1">
                          Jul-Aug
                        </span>
                      </div>

                      {/* 6. Sep-Oct (Below Baseline) */}
                      <div className="flex flex-col items-center">
                        <div className="h-6" />
                        <div className="flex items-start justify-center gap-1 sm:gap-1.5 h-20 mt-3">
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#1b7a43] rounded-b-lg h-16" />
                          <div className="w-3.5 sm:w-6 md:w-8 bg-[#0088cc] rounded-b-lg h-8" />
                        </div>
                        <span className="text-[10px] font-semibold text-slate-400 whitespace-nowrap mt-1">
                          Sep-Oct
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Button: + Add New Condition */}
          <div className="flex justify-center mt-5 sm:mt-6">
            <button className="flex items-center gap-1.5 px-5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 shadow-sm transition-all cursor-pointer active:scale-95">
              <Plus className="w-4 h-4 text-slate-600" />
              <span>Add New Condition</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

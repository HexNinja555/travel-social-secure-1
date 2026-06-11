import React from 'react';
import { usePaxo } from '../store';
import { useModal } from '../sheets';
import { Avatar, Pill, Button, SectionTitle } from '../ui';
import { computeBalances, memberName, CATEGORY_COLORS, ME } from '@/lib/paxoData';
import { Plus, Receipt, ArrowRight, CheckCircle2, Wallet } from 'lucide-react';

const ExpensesScreen: React.FC = () => {
  const { activeTrip, settleExpense, toast } = usePaxo();
  const { open } = useModal();
  const { net, settlements } = computeBalances(activeTrip);
  const total = activeTrip.expenses.filter((e) => !e.settled).reduce((s, e) => s + e.amount, 0);
  const myNet = net[ME.id] || 0;

  return (
    <div className="px-5 pt-3 pb-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-[24px] font-extrabold text-slate-900">Expenses</h1>
        <Button onClick={() => open('expense')} className="!px-4 !py-2.5 !text-[14px]"><Plus size={16} />Add</Button>
      </div>

      {/* Balance hero */}
      <div className="rounded-3xl bg-gradient-to-br from-[#1A4D7C] to-[#4A90E2] p-5 text-white shadow-xl shadow-[#1A4D7C]/30 mb-5">
        <p className="text-white/70 text-[13px]">Your balance · {activeTrip.name}</p>
        <p className="text-3xl font-extrabold mt-1">{myNet >= 0 ? '+' : '-'}{activeTrip.currency} {Math.abs(myNet).toFixed(2)}</p>
        <p className="text-white/80 text-[13px] mt-1">{myNet >= 0 ? 'You are owed money' : 'You owe the group'}</p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/20">
          <div><p className="text-white/60 text-[11px]">Trip total (unsettled)</p><p className="font-bold text-[15px]">{activeTrip.currency} {total.toFixed(2)}</p></div>
          <div><p className="text-white/60 text-[11px]">Expenses</p><p className="font-bold text-[15px]">{activeTrip.expenses.length}</p></div>
        </div>
      </div>

      {/* Who owes whom */}
      <SectionTitle>Simplified settlements</SectionTitle>
      <div className="mb-6">
        {settlements.length === 0 ? (
          <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle2 size={22} className="text-emerald-600" /><p className="text-[14px] font-semibold text-emerald-800">Everyone is settled up!</p>
          </div>
        ) : (
          settlements.map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 mb-2.5 flex items-center gap-3">
              <Avatar src={activeTrip.members.find((m) => m.id === s.from)?.avatar || ''} size={34} />
              <ArrowRight size={16} className="text-slate-400" />
              <Avatar src={activeTrip.members.find((m) => m.id === s.to)?.avatar || ''} size={34} />
              <p className="flex-1 text-[13.5px] text-slate-700"><b>{memberName(activeTrip, s.from)}</b> owes <b>{memberName(activeTrip, s.to)}</b></p>
              <span className="font-extrabold text-[#1A4D7C] text-[14px]">{activeTrip.currency} {s.amount.toFixed(2)}</span>
            </div>
          ))
        )}
      </div>

      {/* Expense list */}
      <SectionTitle>All expenses</SectionTitle>
      {activeTrip.expenses.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-8 text-center">
          <Wallet size={32} className="text-slate-300 mx-auto mb-2" />
          <p className="text-slate-500 text-[14px]">No expenses yet — add your first.</p>
        </div>
      ) : (
        activeTrip.expenses.map((e) => (
          <div key={e.id} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 mb-2.5">
            <div className="flex items-center gap-3">
              <span className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ background: CATEGORY_COLORS[e.category] + '1A', color: CATEGORY_COLORS[e.category] }}><Receipt size={20} /></span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2"><p className="font-bold text-slate-900 text-[15px] truncate">{e.title}</p>{e.settled && <Pill color="#22B07D">settled</Pill>}</div>
                <p className="text-[12.5px] text-slate-500">{memberName(activeTrip, e.paidBy)} paid · split {e.splitBetween.length} ways</p>
              </div>
              <div className="text-right">
                <p className="font-extrabold text-slate-900">{activeTrip.currency} {e.amount.toFixed(2)}</p>
                <p className="text-[11px] text-slate-400">{activeTrip.currency} {(e.amount / e.splitBetween.length).toFixed(2)} each</p>
              </div>
            </div>
            {!e.settled && (
              <button onClick={() => settleExpense(activeTrip.id, e.id)} className="mt-3 w-full py-2 rounded-xl bg-emerald-50 text-emerald-700 text-[13px] font-bold active:bg-emerald-100">Mark as settled</button>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default ExpensesScreen;

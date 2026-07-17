import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import EarningList from "../../components/photographer/revenue/EarningList";
import Withdrawal from "../../components/photographer/revenue/Withdrawal";


const TABS = [
  { key: "earnings",   label: "Earnings" },
  { key: "withdrawal", label: "Withdrawal" },
];

export default function Earning() {
  const [activeTab, setActiveTab] = useState("earnings");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-semibold text-slate-700">Earnings & Withdrawals</h1>
        <p className="text-sm text-slate-400 mt-0.5">Track your income and move funds to your account</p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 rounded-xl border border-slate-100 bg-white p-1 w-fit shadow-sm">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
              activeTab === tab.key
                ? "bg-sky-500 text-white shadow-sm"
                : "text-slate-500 hover:text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
        >
          {activeTab === "earnings"   && <EarningList />}
          {activeTab === "withdrawal" && <Withdrawal />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
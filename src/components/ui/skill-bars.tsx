"use client";

import { motion, useReducedMotion } from "framer-motion";

import { portfolio } from "@/data/portfolio";

/** Segmented proficiency bars that fill in when scrolled into view. */
export function SkillBars() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="mt-10 space-y-6 lg:mt-12 lg:space-y-7">
      {portfolio.capabilities.map((capability, index) => (
        <div key={capability.label}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="text-[12px] font-bold uppercase tracking-[0.14em] text-gold-bright">
              {capability.label}
            </span>
            <span className="font-mono text-[12px] font-medium text-gold/80">{capability.value}%</span>
          </div>
          <div
            role="progressbar"
            aria-label={`${capability.label} proficiency`}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={capability.value}
            className="relative mt-3 h-[10px] w-full overflow-hidden"
          >
            <div aria-hidden className="tick-track absolute inset-0 text-gold/20" />
            {reduceMotion ? (
              <div
                aria-hidden
                className="tick-track absolute inset-y-0 left-0 text-gold-bright"
                style={{ width: `${capability.value}%` }}
              />
            ) : (
              <motion.div
                aria-hidden
                className="tick-track absolute inset-y-0 left-0 text-gold-bright"
                initial={{ width: 0 }}
                whileInView={{ width: `${capability.value}%` }}
                viewport={{ once: true, amount: 0.8 }}
                transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1], delay: 0.08 * index }}
              />
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

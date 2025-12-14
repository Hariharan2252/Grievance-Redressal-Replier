// src/components/Stepper.jsx
import React from 'react';
import { motion } from 'framer-motion';

export default function Stepper({ steps, current, setCurrent }) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-6">
      <div className="flex justify-between mb-2">
        {steps.map((label, i) => {
          // Mark last step as complete if current >= last
          let status = current === i
            ? 'active'
            : current > i
              ? 'complete'
              : 'inactive';
          if (i === steps.length - 1 && current >= i) status = 'complete';

          return (
            <div key={i} className="flex flex-col items-center">
              <motion.div
                animate={status}
                variants={{
                  inactive: { scale: 1, backgroundColor: '#E5E7EB', color: '#6B7280' },
                  active:   { scale: 1.1, backgroundColor: '#A78BFA', color: '#FFF' },
                  complete: { scale: 1.2, backgroundColor: '#8B5CF6', color: '#FFF' },
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                onClick={() => setCurrent(i)}
                className="w-10 h-10 flex items-center justify-center rounded-full font-semibold cursor-pointer"
              >
                {status === 'complete' ? '✔' : i + 1}
              </motion.div>
              <div className="text-xs mt-1">{label}</div>
            </div>
          );
        })}
      </div>

      <div className="overflow-hidden h-2 bg-gray-300 rounded">
        <motion.div
          className="bg-purple-600 h-full"
          transition={{ duration: 0.5 }}
          style={{ width: `${((current + 1) / steps.length) * 100}%` }}
        />
      </div>
    </div>
  );
}


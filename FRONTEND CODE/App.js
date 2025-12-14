// src/App.js
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Stepper from './components/Stepper';
import './index.css';

export default function App() {
  const PROJECT_NAME = "Grievance Redressal Replier";
  const steps = ['Grievances', 'Tone/Department', 'Responses'];
  const [current, setCurrent] = useState(0);

  const [text, setText] = useState('');
  const [tone, setTone] = useState('');
  const [department, setDepartment] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);

  // Keyboard navigation
  useEffect(() => {
    const handler = (e) => {
      if (e.ctrlKey && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        setCurrent(prev => {
          if (e.key === 'ArrowRight' && prev < steps.length - 1) return prev + 1;
          if (e.key === 'ArrowLeft' && prev > 0) return prev - 1;
          return prev;
        });
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [steps.length]);

  // Initialize AOS for scroll animations
  useEffect(() => {
    AOS.init({ once: true, duration: 700, easing: 'ease-out-cubic' });
  }, []);

  // Validate and navigate or submit
  const handleSubmit = async () => {
    if (
      (current === 0 && !text.trim()) ||
      (current === 1 && (!tone || !department))
    ) {
      return alert(
        current === 0
          ? 'Please describe your grievance.'
          : 'Please select tone and department.'
      );
    }

    if (current < 2) {
      return setCurrent(current + 1);
    }

    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/generate-reply', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ text, tone, department }),
      });
      const data = await res.json();
      setReply(data.reply);
    } catch {
      setReply('Error generating reply.');
    } finally {
      setLoading(false);
    }
  };

  // Animation variants
  const variants = {
    enter: { opacity: 0, y: 20 },
    center: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
  };

  // Tailwind field animation classes
  const fieldClasses = `
    w-full sm:w-auto p-4 mb-4 border rounded-lg
    focus:ring-2 focus:ring-purple-400
    hover:scale-[1.02] transform transition duration-300 ease-in-out
  `;

  return (
    <div className="min-h-screen bg-purple-50 py-12 flex flex-col items-center">
      <h1 className="text-4xl font-extrabold text-purple-800 mb-6">{PROJECT_NAME}</h1>
      <Stepper steps={steps} current={current} setCurrent={setCurrent} />

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.4 }}
          className="w-11/12 sm:w-2/3 lg:w-1/2 space-y-4"
        >
          {current === 0 && (
            <textarea
              rows="5"
              placeholder="Describe your grievance..."
              value={text}
              onChange={e => setText(e.target.value)}
              className="w-full p-4 border rounded-lg focus:ring-2 focus:ring-purple-400"
            />
          )}

          {current === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1">Select tone:</label>
                <select
                  value={tone}
                  onChange={e => setTone(e.target.value)}
                  className={fieldClasses}
                >
                  <option value="">-- Select tone --</option>
                  {['Empathetic','Formal','Assertive','Apologetic','Professional','Friendly'].map(t => (
                    <option key={t} value={t.toLowerCase()}>{t}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-1">Select department:</label>
                <select
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className={fieldClasses}
                >
                  <option value="">-- Select department --</option>
                  {['HR','Payroll','IT Support','Finance','Administration'].map(d => (
                    <option key={d} value={d.toLowerCase()}>{d}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {current === 2 && (
            <div data-aos="fade-up">
              {loading ? (
                <p className="text-center">Generating reply...</p>
              ) : reply ? (
                <div className="bg-white p-4 rounded shadow">
                  <h3 className="font-semibold mb-2">Generated Reply:</h3>
                  <p>{reply}</p>
                </div>
              ) : (
                <p className="text-center">Click "Submit" to generate your reply.</p>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex gap-4">
        {current > 0 && (
          <button
            onClick={() => setCurrent(current - 1)}
            className="px-6 py-2 bg-gray-300 rounded hover:bg-gray-400 transition"
          >
            Back
          </button>
        )}
        <button
          onClick={handleSubmit}
          disabled={loading}
          className={`px-6 py-2 rounded text-white transition ${
            loading ? 'bg-purple-400 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700'
          }`}
        >
          {loading ? 'Submitting...' : (current < 2 ? 'Next' : 'Submit')}
        </button>
      </div>

      <p className="mt-4 text-sm text-gray-600 text-center transition-opacity duration-300">
        Use <kbd className="px-1 bg-gray-200 rounded">Ctrl</kbd> + 
        <kbd className="px-1 bg-gray-200 rounded">←</kbd>/<kbd className="px-1 bg-gray-200 rounded">→</kbd> to navigate.
      </p>
    </div>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare } from 'lucide-react';
import { PLOT_OPTIONS } from '../../constants/plotOptions';

const SUGGESTED_PROMPTS = [
  'Change to 7 Marla',
  'Use 250 sq.ft per marla',
  'Add 1 more bedroom',
  'Remove ventilation gallery',
  'Switch to 3D view'
];

export default function AIHelperSidebar({
  config,
  onChangeConfig,
  viewMode,
  onChangeViewMode,
  isNight,
  onChangeNight
}) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Describe any change you want in plain English — for example, "Change to 7 Marla", "Use 250 sq.ft marla", "Add 1 more bedroom", or "Switch to 3D".'
    }
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const applyNaturalLanguage = (raw) => {
    const text = raw.toLowerCase().trim();
    const updates = { ...config, preferences: { ...config.preferences } };
    const actions = [];

    // 1. Marla size (3, 5, 7, 10)
    const marlaMatch = text.match(/\b(3|5|7|10)\s*marla/);
    if (marlaMatch) {
      const m = parseInt(marlaMatch[1], 10);
      const target = PLOT_OPTIONS.find((p) => p.marla === m);
      if (target) {
        updates.selectedPlotId = target.id;
        if (m === 3 && updates.roomsOnGround > 2) updates.roomsOnGround = 2;
        if ((m === 5 || m === 7) && updates.roomsOnGround > 3) updates.roomsOnGround = 3;
        actions.push(`Updated plot size to ${m} Marla`);
      }
    }

    // 2. Sq.ft per Marla (272, 250, 240, 225)
    const sqftMatch = text.match(/\b(272|250|240|225)\b/);
    if (sqftMatch) {
      const sq = parseInt(sqftMatch[1], 10);
      updates.marlaSqFt = sq;
      actions.push(`Set Marla standard to ${sq} sq.ft`);
    } else if (text.includes('standard marla')) {
      updates.marlaSqFt = 272;
      actions.push('Set Marla standard to 272 sq.ft');
    }

    // 3. Rooms count
    const currentPlot = PLOT_OPTIONS.find((p) => p.id === updates.selectedPlotId) || PLOT_OPTIONS[1];
    const maxRooms = Math.max(...currentPlot.allowedRooms);
    const roomNumMatch = text.match(/\b(1|2|3|4)\s*(bed|bedroom|bedrooms|room|rooms)/);
    if (roomNumMatch) {
      let desired = parseInt(roomNumMatch[1], 10);
      if (desired > maxRooms) {
        desired = maxRooms;
        actions.push(`Adjusted bedrooms to ${desired} (maximum allowed on ${currentPlot.title})`);
      } else {
        actions.push(`Set ground floor bedrooms to ${desired}`);
      }
      updates.roomsOnGround = desired;
    } else if (text.includes('more room') || text.includes('more bedroom') || text.includes('add a room') || text.includes('add a bedroom') || text.includes('add room') || text.includes('add bedroom')) {
      const next = Math.min(maxRooms, updates.roomsOnGround + 1);
      if (next === updates.roomsOnGround) {
        actions.push(`${currentPlot.title} already has the maximum ${maxRooms} ground bedrooms`);
      } else {
        updates.roomsOnGround = next;
        actions.push(`Increased bedrooms to ${next}`);
      }
    } else if (text.includes('fewer room') || text.includes('less room') || text.includes('remove a room') || text.includes('remove bedroom')) {
      const next = Math.max(1, updates.roomsOnGround - 1);
      updates.roomsOnGround = next;
      actions.push(`Reduced bedrooms to ${next}`);
    }

    // 4. Ventilation Gallery
    if (text.includes('gallery') || text.includes('ventilation')) {
      if (text.includes('no ') || text.includes('remove') || text.includes('without') || text.includes('off')) {
        updates.wantsGallery = false;
        actions.push('Disabled ventilation gallery (full covered area)');
      } else if (text.includes('add') || text.includes('yes') || text.includes('include') || text.includes('enable') || text.includes('with')) {
        updates.wantsGallery = true;
        actions.push('Enabled air ventilation gallery');
      }
    }

    // 5. Garden (10 Marla)
    if (text.includes('garden') || text.includes('lawn')) {
      if (text.includes('no ') || text.includes('remove') || text.includes('without')) {
        updates.wantsGarden = false;
        actions.push('Removed front garden');
      } else {
        if (currentPlot.marla !== 10) {
          actions.push('Front garden is available on 10 Marla plots');
        } else {
          updates.wantsGarden = true;
          if (updates.roomsOnGround >= 4) {
            updates.roomsOnGround = 3;
            actions.push('Enabled front garden and adjusted bedrooms to 3 for PDA compliance');
          } else {
            actions.push('Enabled front garden');
          }
        }
      }
    }

    // 6. Parking, Kitchen & Drawing preferences
    if (text.includes('bike')) {
      updates.preferences.parking = 'bike_only';
      actions.push('Switched porch to motorbike bay');
    } else if (text.includes('car porch') || text.includes('car parking')) {
      updates.preferences.parking = 'car_porch';
      actions.push('Enabled car porch');
    }

    if (text.includes('closed kitchen')) {
      updates.preferences.kitchenType = 'closed';
      actions.push('Set kitchen to closed style');
    } else if (text.includes('open kitchen')) {
      updates.preferences.kitchenType = 'open';
      actions.push('Set kitchen to open style');
    }

    if (text.includes('open drawing') || text.includes('open with lounge')) {
      updates.preferences.drawingStyle = 'open_lounge';
      actions.push('Set drawing room to open with lounge');
    } else if (text.includes('separate drawing')) {
      updates.preferences.drawingStyle = 'separate';
      actions.push('Set drawing room as separate room');
    }

    // 7. View Mode & Lighting
    if (text.includes('3d')) {
      onChangeViewMode('3d');
      actions.push('Switched to 3D Naksha view');
    } else if (text.includes('2d') || text.includes('blueprint')) {
      onChangeViewMode('2d');
      actions.push('Switched to 2D Architectural Naksha');
    }

    if (text.includes('night') || text.includes('lights on')) {
      onChangeNight(true);
      if (viewMode !== '3d') onChangeViewMode('3d');
      actions.push('Enabled 3D night lighting');
    } else if (text.includes('day') || text.includes('sunlight')) {
      onChangeNight(false);
      if (viewMode !== '3d') onChangeViewMode('3d');
      actions.push('Switched 3D view to daylight');
    }

    if (actions.length > 0) {
      onChangeConfig(updates);
      return `Done: ${actions.join(' • ')}.`;
    }

    return 'I can help update your plot size (3, 5, 7, 10 Marla), Marla sq.ft (272, 250, 240, 225), bedroom count, ventilation gallery, front garden, or switch between 2D/3D and Day/Night lighting. Try saying: "Change to 7 Marla with 3 bedrooms".';
  };

  const handleSend = (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed) return;

    const reply = applyNaturalLanguage(trimmed);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: reply }
    ]);
    if (textToSend === undefined) setInput('');
  };

  return (
    <aside className="no-print w-full lg:w-80 shrink-0 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col overflow-hidden shadow-sm h-[520px] lg:h-[calc(100vh-145px)] lg:sticky lg:top-20">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              AI Naksha Helper
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Explain changes in natural language
            </p>
          </div>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] px-3 py-2 rounded-lg text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-slate-900 dark:bg-amber-500 text-white dark:text-slate-950 font-medium'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Quick Suggestions */}
      <div className="px-3.5 py-2 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5 bg-slate-50/70 dark:bg-slate-900">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleSend(prompt)}
            className="text-[10px] font-medium px-2 py-1 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500 transition-colors"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="p-3 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 bg-white dark:bg-slate-900"
      >
        <div className="relative flex-1">
          <MessageSquare className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Make it 7 Marla with 3 rooms..."
            className="w-full pl-8 pr-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-amber-500"
          />
        </div>
        <button
          type="submit"
          aria-label="Send instruction"
          className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-amber-500 dark:hover:bg-amber-400 text-white dark:text-slate-950 transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  );
}

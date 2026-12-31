import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, MessageSquare, CheckCircle2, XCircle } from 'lucide-react';
import { nakshaApi } from '../../api/nakshaApi';

const SUGGESTED_PROMPTS = [
  'Increase the master bedroom size by 1 ft',
  'Move the kitchen to the back',
  'Add a store room',
  'Switch to 3D view'
];

export default function AIHelperSidebar({
  activePlan,
  onPlanModified,
  onChangeViewMode,
  onChangeNight
}) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingPreview, setPendingPreview] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: 'Describe an architectural change in plain English. I send it to the Node.js backend → Python FastAPI AI service, validate the preview, and save revisions to PostgreSQL only after you confirm.'
    }
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, pendingPreview]);

  const handleSend = async (textToSend) => {
    const trimmed = (textToSend ?? input).trim();
    if (!trimmed || busy) return;
    if (textToSend === undefined) setInput('');

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);

    // Local view/theme shortcuts (no DB change needed)
    const lower = trimmed.toLowerCase();
    if (lower === 'switch to 3d view' || lower === 'switch to 3d') {
      onChangeViewMode('3d');
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Switched to 3D Interactive Model.' }]);
      return;
    }
    if (lower === 'switch to 2d view' || lower === 'switch to 2d') {
      onChangeViewMode('2d');
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Switched to 2D Architectural Naksha.' }]);
      return;
    }
    if (lower.includes('night mode')) {
      onChangeNight(true);
      onChangeViewMode('3d');
      setMessages((prev) => [...prev, { role: 'assistant', text: 'Enabled 3D night lighting.' }]);
      return;
    }

    if (!activePlan?.id) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Generate a plan from the backend first before requesting AI modifications.' }
      ]);
      return;
    }

    setBusy(true);
    setPendingPreview(null);
    try {
      // 1. Send instruction to Node.js backend -> Python FastAPI AI service
      const agentRes = await nakshaApi.sendAgentMessage({
        planId: activePlan.id,
        message: trimmed,
        floorPlanContext: activePlan.floorPlanData
      });
      const action = agentRes.data.action;

      // 2. Ask backend to preview & validate the proposed modification
      const previewRes = await nakshaApi.previewModification(activePlan.id, action);
      const preview = previewRes.data;

      setPendingPreview(preview);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `${preview.summary} Validation status: ${preview.validationReport.status}. ${
            preview.canApply
              ? 'Please confirm below to save this change (previous version will be kept in revision history).'
              : 'This modification cannot be applied because it failed geometry validation.'
          }`
        }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Error: ${err.message}`
        }
      ]);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmApply = async () => {
    if (!pendingPreview || !activePlan?.id) return;
    setBusy(true);
    try {
      const modRes = await nakshaApi.applyModification(
        activePlan.id,
        pendingPreview.action,
        true
      );
      onPlanModified(modRes.data.plan);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Saved v${modRes.data.plan.currentVersion} to PostgreSQL. Previous version preserved in revision history (${modRes.data.summary}).`
        }
      ]);
      setPendingPreview(null);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Rejected: ${err.message}` }
      ]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="no-print w-full lg:w-80 shrink-0 bg-white dark:bg-[#1e1e1b] border border-stone-200 dark:border-[#30302a] rounded-xl flex flex-col overflow-hidden shadow-sm h-[520px] lg:h-[calc(100vh-180px)]">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-stone-200 dark:border-[#30302a] bg-stone-50 dark:bg-[#242420] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-stone-900 dark:bg-[#c8a96e] text-white dark:text-[#181816] flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-[#f2f1ec]">
              AI Naksha Helper
            </h2>
            <p className="text-[11px] text-stone-500 dark:text-[#a6a49a]">
              Ask to move or resize rooms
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
              className={`max-w-[90%] px-3 py-2 rounded-lg text-xs leading-relaxed ${
                m.role === 'user'
                  ? 'bg-slate-900 dark:bg-[#c8a96e] text-white dark:text-[#181816] font-medium'
                  : 'bg-slate-100 dark:bg-[#262622] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#34342e]'
              }`}
            >
              {m.text}
            </div>
          </div>
        ))}

        {/* Preview Confirmation Box */}
        {pendingPreview && (
          <div className="p-2.5 rounded-lg bg-[#f9f5ec] dark:bg-[#2a251b] border border-[#d6be8c] dark:border-[#c8a96e]/50 space-y-2 text-xs">
            <div className="font-bold text-[#5c451f] dark:text-[#e6d5b3]">
              Confirm Plan Modification
            </div>
            <div className="text-[11px] text-[#7c6131] dark:text-[#c8a96e]">
              Intent: <code>{pendingPreview.action.intent}</code> • Status:{' '}
              <strong>{pendingPreview.validationReport.status}</strong>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={!pendingPreview.canApply || busy}
                onClick={handleConfirmApply}
                className="flex-1 py-1.5 px-2 rounded bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-400 text-white font-semibold flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Apply &amp; Save</span>
              </button>
              <button
                type="button"
                onClick={() => setPendingPreview(null)}
                className="py-1.5 px-2 rounded bg-white dark:bg-[#262622] border border-slate-300 dark:border-[#3e3e37] text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-1"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Cancel</span>
              </button>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Suggestions */}
      <div className="px-3.5 py-2 border-t border-slate-100 dark:border-[#30302a] flex flex-wrap gap-1.5 bg-slate-50/70 dark:bg-[#1e1e1b]">
        {SUGGESTED_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            disabled={busy}
            onClick={() => handleSend(prompt)}
            className="text-[10px] font-medium px-2 py-1 rounded bg-white dark:bg-[#262622] border border-slate-200 dark:border-[#34342e] text-slate-600 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500 transition-colors disabled:opacity-50"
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
        className="p-3 border-t border-slate-200 dark:border-[#30302a] flex items-center gap-2 bg-white dark:bg-[#1e1e1b]"
      >
        <div className="relative flex-1">
          <MessageSquare className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={input}
            disabled={busy}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. Increase master bedroom..."
            className="w-full pl-8 pr-3 py-2 rounded-lg text-xs bg-slate-50 dark:bg-[#262622] border border-slate-300 dark:border-[#34342e] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-[#c8a96e] disabled:opacity-60"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          aria-label="Send instruction"
          className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-[#c8a96e] dark:hover:bg-[#d4b87e] text-white dark:text-[#181816] transition-colors disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  );
}

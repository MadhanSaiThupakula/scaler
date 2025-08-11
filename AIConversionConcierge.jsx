import React, { useEffect, useState, useRef } from "react";

// AI Conversion Concierge - frontend-only prototype
// Tailwind CSS assumed to be available in the preview environment.

export default function AIConversionConcierge() {
  const sampleLeads = [
    { id: 1, name: "Madhan Sai", email: "madhan@example.com", persona: "student", score: 85, status: "registered", joined: false },
    { id: 2, name: "Person2", email: "person2@example.com", persona: "professional", score: 45, status: "registered", joined: false },
    { id: 3, name: "Aisha Khan", email: "aisha@example.com", persona: "student", score: 62, status: "registered", joined: false },
  ];

  const [leads, setLeads] = useState(sampleLeads);
  const [selectedLeadId, setSelectedLeadId] = useState(1);
  const [messages, setMessages] = useState({});
  const [nudge, setNudge] = useState(null);
  const [showNudgeModal, setShowNudgeModal] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const countdownRef = useRef(null);

  useEffect(() => {
    const initial = {};
    leads.forEach((l) => {
      initial[l.id] = [
        { from: "system", text: `Welcome ${l.name}! Registered for the upcoming class.`, time: new Date().toLocaleString() },
      ];
    });
    setMessages(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedLead = leads.find((l) => l.id === selectedLeadId);

  function generateTeaser(lead) {
    if (!lead) return "";
    const tone = lead.persona === "student" ? "friendly" : "professional";
    return `${lead.name}, get ready! A quick teaser:\n\nIn this session you'll learn the 3-step roadmap to become a Data Engineer — hands-on projects, resume tips & interview prep. (${tone} tone)`;
  }

  function generateSummary(lead) {
    if (!lead) return "";
    return `Hi ${lead.name},\n\nYou missed a powerful session on Data Engineering fundamentals: ETL pipelines, data lakes, and real-world project structure. Join the recorded session here and use code NEXT10 for 10% off the premium track.`;
  }

  function sendMessage(leadId, from, text) {
    setMessages((m) => ({ ...m, [leadId]: [...(m[leadId] || []), { from, text, time: new Date().toLocaleTimeString() }] }));
  }

  function handleSendTeaser() {
    if (!selectedLead) return;
    sendMessage(selectedLead.id, "bot", generateTeaser(selectedLead));
  }

  function handleScheduleReminder() {
    if (!selectedLead) return;
    sendMessage(selectedLead.id, "bot", `Reminder scheduled. We'll ping ${selectedLead.name} 10s before event.`);
    setTimeout(() => {
      sendMessage(selectedLead.id, "bot", `Hey ${selectedLead.name}! Reminder: your class starts soon. Join with this link: [Join Now]`);
    }, 10000);
  }

  function handleTriggerNudge() {
    if (!selectedLead) return;
    setNudge({ leadId: selectedLead.id, expiresAt: Date.now() + 15 * 60 * 1000 });
    setShowNudgeModal(true);
    setCountdown(15 * 60);
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(countdownRef.current);
          setShowNudgeModal(false);
          sendMessage(selectedLead.id, "bot", `Nudge expired for ${selectedLead.name}.`);
          return 0;
        }
        return c - 1;
      });
    }, 1000);

    sendMessage(selectedLead.id, "bot", `Only 15 minutes left! Seats are filling — Reserve your spot now: [Reserve]`);
  }

  function formatCountdown(s) {
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  }

  function handleConvertLead() {
    if (!selectedLead) return;
    setLeads((ls) => ls.map((x) => (x.id === selectedLead.id ? { ...x, status: "converted", joined: true } : x)));
    sendMessage(selectedLead.id, "bot", `Congrats ${selectedLead.name} — you're converted! Sending welcome & upsell.`);
    sendMessage(selectedLead.id, "email", generateSummary(selectedLead));
  }

  function handleSendManualReply(text) {
    if (!selectedLead) return;
    sendMessage(selectedLead.id, "rep", text);
  }

  function scoreColor(score) {
    if (score >= 75) return "bg-green-100 text-green-800";
    if (score >= 50) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 md:gap-6 p-4 md:p-6">
          {/* Left: Leads list */}
          <div className="col-span-1 border-b md:border-b-0 md:border-r pb-4 md:pb-0 md:pr-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Leads</h3>
              <div className="text-sm text-gray-500">{leads.length}</div>
            </div>
            <div className="space-y-3">
              {leads.map((l) => (
                <button
                  key={l.id}
                  onClick={() => setSelectedLeadId(l.id)}
                  className={`w-full text-left p-3 rounded-lg hover:bg-gray-50 flex items-center justify-between ${selectedLeadId === l.id ? 'ring-2 ring-indigo-200 bg-indigo-50' : ''}`}>
                  <div>
                    <div className="font-medium">{l.name}</div>
                    <div className="text-xs text-gray-500">{l.email}</div>
                    <div className="text-xs mt-1">
                      <span className={`inline-block px-2 py-0.5 text-xs font-medium rounded ${scoreColor(l.score)}`}>{l.score}%</span>
                      <span className="ml-2 text-xs px-2 py-0.5 bg-gray-100 rounded">{l.persona}</span>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">{l.status}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Middle: Lead detail & actions */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold">{selectedLead?.name}</h2>
                <div className="text-sm text-gray-500">{selectedLead?.email} • {selectedLead?.persona}</div>
                <div className="mt-3">
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${scoreColor(selectedLead?.score)}`}>{selectedLead?.score}% conversion</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button onClick={handleSendTeaser} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Send Teaser</button>
                <button onClick={handleScheduleReminder} className="px-4 py-2 border rounded-md">Schedule Reminder</button>
                <button onClick={handleTriggerNudge} className="px-4 py-2 bg-orange-100 text-orange-800 rounded-md">Trigger Nudge</button>
                <button onClick={handleConvertLead} className="px-4 py-2 bg-green-600 text-white rounded-md">Convert</button>
              </div>
            </div>

            <div className="mt-6 bg-gray-50 p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Activity & Messages</h4>
              <div className="h-64 overflow-auto p-2 space-y-3 bg-white rounded">
                {(messages[selectedLeadId] || []).map((m, idx) => (
                  <div key={idx} className={`p-3 rounded ${m.from === 'bot' ? 'bg-indigo-50' : m.from === 'email' ? 'bg-gray-100' : m.from === 'rep' ? 'bg-green-50' : 'bg-white'}`}>
                    <div className="text-xs text-gray-400">{m.time} • {m.from.toUpperCase()}</div>
                    <div className="mt-1 whitespace-pre-wrap">{m.text}</div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input id="reply" placeholder="Write a quick reply..." className="flex-1 p-2 border rounded" />
                <button onClick={() => {
                  const el = document.getElementById('reply');
                  if (!el) return;
                  const val = (el as HTMLInputElement).value;
                  if (!val) return;
                  handleSendManualReply(val);
                  (el as HTMLInputElement).value = '';
                }} className="px-4 py-2 bg-indigo-600 text-white rounded-md">Reply</button>
              </div>
            </div>
          </div>

          {/* Right: Preview & Upsell Email composer */}
          <div className="col-span-1 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-4">
            <div className="sticky top-6">
              <h4 className="font-semibold mb-2">Preview</h4>

              <div className="bg-white p-3 rounded shadow-sm mb-4">
                <div className="text-xs text-gray-400">Next Action</div>
                <div className="mt-2 text-sm">{selectedLead?.joined ? 'Joined / Converted' : 'Awaiting action'}</div>
                <div className="mt-3 space-y-2">
                  <button onClick={() => sendMessage(selectedLead.id, 'bot', `Hey ${selectedLead.name}! Quick teaser: Learn X, Y, Z in 45 mins.`)} className="w-full px-3 py-2 border rounded">Send Quick Teaser</button>
                  <button onClick={() => { sendMessage(selectedLead.id, 'bot', `Reminder sent at ${new Date().toLocaleTimeString()}`); }} className="w-full px-3 py-2 border rounded">Send Reminder</button>
                </div>
              </div>

              <div className="bg-white p-3 rounded shadow-sm">
                <div className="text-xs text-gray-400">Post-purchase Upsell (Email)</div>
                <div className="mt-2 text-sm">Auto-generate a friendly upsell email after conversion.</div>
                <div className="mt-3">
                  <button onClick={() => {
                    const summary = generateSummary(selectedLead);
                    setMessages((m) => ({ ...m, [selectedLead.id]: [...(m[selectedLead.id] || []), { from: 'email', text: summary, time: new Date().toLocaleTimeString() }] }));
                  }} className="w-full px-3 py-2 bg-indigo-600 text-white rounded">Generate Upsell Email</button>
                </div>
              </div>

              <div className="mt-4 text-xs text-gray-500">Prototype note: This is a frontend-only mock of the tool. In a production build, each action would call server APIs for AI generation (ChatGPT), media creation (Canva), and messaging (Twilio).</div>
            </div>
          </div>
        </div>
      </div>

      {showNudgeModal && nudge && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
            <h3 className="text-lg font-bold">Urgency Nudge Sent</h3>
            <p className="mt-2 text-sm text-gray-600">A nudge was sent to <span className="font-medium">{selectedLead.name}</span>. Countdown active.</p>
            <div className="mt-4 text-3xl font-mono text-center">{formatCountdown(countdown)}</div>
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
              <button onClick={() => { setShowNudgeModal(false); clearInterval(countdownRef.current); }} className="px-4 py-2 border rounded">Close</button>
              <button onClick={() => { setCountdown(60 * 15); }} className="px-4 py-2 bg-indigo-600 text-white rounded">Extend +15m</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

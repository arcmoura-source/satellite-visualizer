import React, { useState, useEffect, useRef } from 'react';
import type { SatelliteMetadata } from '../data/satellites';
import type { SatelliteLiveTelemetry } from '../utils/orbital';
import { querySatelliteAgent, type ChatMessage } from '../utils/aiAgent';
import {
  Terminal,
  Send,
  Trash2,
  Key,
  Copy,
  Check,
  HelpCircle,
  Loader2
} from 'lucide-react';

interface SatelliteAgentPanelProps {
  satellite: SatelliteMetadata;
  telemetry: SatelliteLiveTelemetry | null;
}

// ── Lightweight inline markdown renderer ──
// Supports: **bold**, *italic*, `code`, and leading bullet • / - / *
function renderMarkdown(text: string): React.ReactNode[] {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    // Detect bullet list items
    const bulletMatch = line.match(/^(\s*)([-•*])\s+(.+)/);
    const content = bulletMatch ? bulletMatch[3] : line;

    const parsed = parseInline(content);

    const lineNode = bulletMatch ? (
      <span key={lineIdx} className="flex items-start gap-1.5 my-0.5">
        <span className="text-slate-500 mt-px shrink-0">•</span>
        <span>{parsed}</span>
      </span>
    ) : (
      <span key={lineIdx}>{parsed}</span>
    );

    // Add line break between lines (except last)
    return lineIdx < lines.length - 1 ? (
      <React.Fragment key={lineIdx}>
        {lineNode}
        {!bulletMatch && <br />}
      </React.Fragment>
    ) : lineNode;
  });
}

function parseInline(text: string): React.ReactNode[] {
  // Pattern: **bold** | *italic* | `code`
  const pattern = /(\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    // Plain text before this match
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined) {
      // **bold**
      nodes.push(<strong key={match.index} className="font-semibold text-slate-100">{match[2]}</strong>);
    } else if (match[3] !== undefined) {
      // *italic*
      nodes.push(<em key={match.index} className="italic text-slate-300">{match[3]}</em>);
    } else if (match[4] !== undefined) {
      // `code`
      nodes.push(
        <code key={match.index} className="bg-white/8 text-emerald-400 px-1 py-0.5 rounded text-[10px] font-mono">
          {match[4]}
        </code>
      );
    }

    lastIndex = match.index + match[0].length;
  }

  // Remaining plain text
  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

interface SatelliteAgentPanelProps {
  satellite: SatelliteMetadata;
  telemetry: SatelliteLiveTelemetry | null;
}

export const SatelliteAgentPanel: React.FC<SatelliteAgentPanelProps> = ({
  satellite,
  telemetry
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Gemini API Key config
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('gemini_api_key') || '';
  });
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState('');

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Reset or initialize greeting when satellite changes
  useEffect(() => {
    const initialGreeting: ChatMessage = {
      id: `init-${satellite.id}-${Date.now()}`,
      sender: 'agent',
      text: `Telemetry and subsystems loaded for **${satellite.name}**.\n\nYou can query specifications regarding the **propulsion system**, **onboard sensors & payload**, **orbital ephemeris**, or **mission history**.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages([initialGreeting]);
  }, [satellite.id, satellite.name]);

  // Auto-scroll on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const responseText = await querySatelliteAgent(
        text,
        satellite,
        telemetry,
        messages,
        apiKey
      );

      const agentMessage: ChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, agentMessage]);
    } catch (err) {
      console.error(err);
      const errorMessage: ChatMessage = {
        id: `agent-err-${Date.now()}`,
        sender: 'agent',
        text: 'An error occurred while processing the request. Please try again.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: `init-reset-${Date.now()}`,
        sender: 'agent',
        text: `Terminal cleared. What would you like to analyze regarding **${satellite.name}**?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleCopyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveApiKey = () => {
    const cleanKey = keyInput.trim();
    setApiKey(cleanKey);
    localStorage.setItem('gemini_api_key', cleanKey);
    setShowKeyModal(false);
  };

  // Quick prompt suggestions
  const suggestedQuestions = [
    'Does it comply with ESA space debris rules?',
    'Operational status and years in orbit?',
    'How does the propulsion system work?',
    'What payload instruments are onboard?',
    'Current orbital altitude and velocity?'
  ];

  return (
    <div className="flex flex-col h-full panel-surface rounded-xl overflow-hidden shadow-2xl">
      {/* Header */}
      <div className="p-3 border-b border-white/10 flex items-center justify-between bg-[#0a1628]/70">
        <div className="flex items-center space-x-2.5">
          <div className="w-7 h-7 rounded-lg bg-[#0d1b35] border border-white/10 flex items-center justify-center text-slate-300">
            <Terminal className="w-3.5 h-3.5" />
          </div>

          <div>
            <div className="flex items-center space-x-1.5">
              <h3 className="text-xs font-semibold text-zinc-100">Mission & Telemetry Console</h3>
              <span className={`text-[10px] bg-[#0d1b35] text-slate-400 border border-white/10 px-1.5 py-0.2 rounded font-mono`}>
                {apiKey ? 'Gemini 2.5 Active' : 'Local Engine'}
              </span>
            </div>
            <p className="text-[10px] text-zinc-400">
              Technical advisory & telemetry for {satellite.name}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => {
              setKeyInput(apiKey);
              setShowKeyModal(true);
            }}
            className={`flex items-center space-x-1.5 text-xs transition-colors ${
              apiKey
                ? 'text-slate-200 bg-[#0d1b35] border border-white/10'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
            title="Configure Google Gemini API Key (Optional)"
          >
            <Key className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={handleClearChat}
            className="p-1.5 text-zinc-400 hover:text-zinc-200 rounded hover:bg-zinc-800/80 transition-colors"
            title="Clear conversation history"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`relative group max-w-[90%] rounded-lg p-3 ${
                msg.sender === 'user'
                  ? 'bg-[#0d1b35] border border-white/12 text-slate-100'
                  : 'bg-[#0a1628]/60 border border-white/8 text-slate-300'
              }`}
            >
              <div className="leading-relaxed text-[11.5px]">
                {msg.sender === 'agent' ? renderMarkdown(msg.text) : msg.text}
              </div>

              <div className="flex items-center justify-between mt-1 text-[9px] text-zinc-500 pt-1 border-t border-white/5 font-mono">
                <span>{msg.timestamp}</span>
                {msg.sender === 'agent' && (
                  <button
                    onClick={() => handleCopyMessage(msg.id, msg.text)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity p-0.5 hover:text-white"
                    title="Copy text"
                  >
                    {copiedId === msg.id ? <Check className="w-2.5 h-2.5 text-emerald-400" /> : <Copy className="w-2.5 h-2.5" />}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-2 bg-[#0a1628] border border-white/10 px-3 py-2 rounded-lg w-fit text-slate-400">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span className="text-[11px]">
              Processing telemetry and mission specifications...
            </span>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Quick Prompts Chips */}
      <div className="px-3 py-1.5 bg-[#0a1628]/60 border-t border-white/8 overflow-x-auto flex items-center space-x-1.5">
        <span className="text-[10px] text-slate-500 font-medium whitespace-nowrap mr-1 flex items-center">
          <HelpCircle className="w-2.5 h-2.5 mr-1 text-slate-500" /> Quick Query:
        </span>
        {suggestedQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            disabled={isLoading}
            className="text-[10px] bg-[#0d1b35]/80 hover:bg-[#0d1b35] text-slate-300 border border-white/10 px-2.5 py-1 rounded whitespace-nowrap transition-colors disabled:opacity-50"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input box */}
      <div className="p-2.5 bg-[#0a1628]/80 border-t border-white/8 flex items-center space-x-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Ask a technical question about ${satellite.name}...`}
          disabled={isLoading}
          className="flex-1 bg-[#0d1b35]/80 border border-white/10 focus:border-white/25 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 outline-none transition-colors font-sans"
        />

        <button
          onClick={() => handleSendMessage()}
          disabled={!inputText.trim() || isLoading}
          className="p-2 rounded-lg bg-zinc-200 text-zinc-950 hover:bg-white disabled:opacity-30 disabled:cursor-not-allowed transition-all flex-shrink-0 font-medium"
          title="Send query"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel-surface border border-white/12 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center space-x-2 text-slate-100">
              <Key className="w-4 h-4 text-slate-300" />
              <h3 className="font-semibold text-sm">Google Gemini API Key (Optional)</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              The application includes a built-in aerospace expert database. If you wish to connect directly to the <b>Gemini 2.5 Flash</b> model for expanded reasoning, enter your API key below:
            </p>

            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-[#0a1628] border border-white/12 rounded-lg px-3 py-2 text-xs text-slate-200 outline-none focus:border-white/25 font-mono"
            />

            <div className="flex justify-end space-x-2 pt-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/8"
              >
                Cancel
              </button>
              {apiKey && (
                <button
                  onClick={() => {
                    setApiKey('');
                    localStorage.removeItem('gemini_api_key');
                    setShowKeyModal(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs text-red-400 hover:bg-red-950/40"
                >
                  Remove Key
                </button>
              )}
              <button
                onClick={handleSaveApiKey}
                className="px-4 py-1.5 rounded-lg text-xs bg-slate-200 hover:bg-white text-slate-950 font-medium"
              >
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

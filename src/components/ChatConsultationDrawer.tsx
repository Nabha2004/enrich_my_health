import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Calendar,
  ShieldCheck,
  Video,
  Phone,
  Sparkles,
} from 'lucide-react';
import { PracticeContent, IMAGES } from '../data/defaultContent';
import { ConsultationMedium } from './BookingModal';

interface ChatMessage {
  id: string;
  sender: 'counselor' | 'client';
  text: string;
  timestamp: string;
  actionButton?: {
    label: string;
    medium: ConsultationMedium;
    packageId: string;
  };
}

interface ChatConsultationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  content: PracticeContent;
  onBookFromChat: (packageId: string, medium: ConsultationMedium, concernText?: string) => void;
}

const QUICK_PROMPTS = [
  'How does Live Chat counselling work?',
  'I feel anxious and overthinking lately',
  'Can I switch from Chat to Audio or Video?',
  'What are the consultation fees?',
];

export const ChatConsultationDrawer: React.FC<ChatConsultationDrawerProps> = ({
  isOpen,
  onClose,
  content,
  onBookFromChat,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'counselor',
      text: `Namaste & welcome to ${content.brandName}. I am ${content.counselorName}'s consultation desk assistant. Whether you prefer a Live Text Chat session, an Audio Call, or a Video Call, this is a safe and confidential space.`,
      timestamp: 'Just now',
    },
    {
      id: 'welcome-2',
      sender: 'counselor',
      text: 'How are you feeling today, or what would you like to know about starting a Chat, Audio, or Video session?',
      timestamp: 'Just now',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  if (!isOpen) return null;

  const generateReply = (userText: string): ChatMessage => {
    const lower = userText.toLowerCase();
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (lower.includes('how') && lower.includes('chat')) {
      return {
        id: `reply-${Date.now()}`,
        sender: 'counselor',
        text: `In a Live Chat Session on ${content.brandName}, you connect 1-on-1 in real time with ${content.counselorName} through a private, encrypted messaging room for 30 or 50 minutes. Many clients choose Chat when they want complete privacy at home or feel shy speaking aloud.`,
        timestamp: now,
        actionButton: {
          label: 'Schedule a 1-on-1 Live Chat Session',
          medium: 'Live Chat',
          packageId: 'individual-session',
        },
      };
    }

    if (
      lower.includes('anxious') ||
      lower.includes('anxiety') ||
      lower.includes('stress') ||
      lower.includes('overthinking') ||
      lower.includes('low') ||
      lower.includes('sad')
    ) {
      return {
        id: `reply-${Date.now()}`,
        sender: 'counselor',
        text: `Thank you for sharing that openly. Experiencing persistent stress or overthinking is exhausting, and you don't have to carry it alone. ${content.counselorName} uses gentle Cognitive Behavioral Therapy (CBT) and mindful grounding to help calm racing thoughts. Would you like to start with a comforting Chat or Audio consultation?`,
        timestamp: now,
        actionButton: {
          label: 'Book Anxiety Relief Session (Chat / Audio / Video)',
          medium: 'Live Chat',
          packageId: 'individual-session',
        },
      };
    }

    if (lower.includes('switch') || lower.includes('audio') || lower.includes('video')) {
      return {
        id: `reply-${Date.now()}`,
        sender: 'counselor',
        text: `Yes, absolutely! You have full flexibility across all three formats—Live Chat, Voice-Only Audio Call, and HD Video Call. You can begin your session in Chat and switch to Audio or Video whenever you feel comfortable.`,
        timestamp: now,
        actionButton: {
          label: 'Choose Format & Time Slot',
          medium: 'Audio Call',
          packageId: 'discovery-session',
        },
      };
    }

    if (lower.includes('fee') || lower.includes('price') || lower.includes('cost') || lower.includes('package')) {
      return {
        id: `reply-${Date.now()}`,
        sender: 'counselor',
        text: `Our consultation plans are transparent across Video, Audio, and Chat:\n• Initial Assessment (30 min): ₹900\n• 1-on-1 Psychotherapy Session (50 min): ₹1,600\n• 4-Session Holistic Transformation Plan: ₹5,800`,
        timestamp: now,
        actionButton: {
          label: 'Book Initial 30-Min Session (₹900)',
          medium: 'Live Chat',
          packageId: 'discovery-session',
        },
      };
    }

    return {
      id: `reply-${Date.now()}`,
      sender: 'counselor',
      text: `Thank you for your note. ${content.counselorName} personally reviews all pre-session reflections so your 1-on-1 consultation is tailored to your exact needs. You can reserve a dedicated Live Chat, Audio, or Video slot right below.`,
      timestamp: now,
      actionButton: {
        label: 'Reserve Your 1-on-1 Consultation Slot',
        medium: 'Live Chat',
        packageId: 'individual-session',
      },
    };
  };

  const handleSendMessage = (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const clientMsg: ChatMessage = {
      id: `client-${Date.now()}`,
      sender: 'client',
      text: trimmed,
      timestamp: now,
    };

    setMessages((prev) => [...prev, clientMsg]);
    setInputText('');
    setIsTyping(true);

    setTimeout(() => {
      const reply = generateReply(trimmed);
      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 650);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1E2621]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-drawer-title"
    >
      <div className="relative w-full max-w-md bg-[#FAF8F5] border-l border-[#E4DFD7] h-full flex flex-col shadow-2xl">
        {/* Top Header */}
        <div className="px-5 py-4 bg-[#F3EFEA] border-b border-[#E4DFD7] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={IMAGES.chitraPortrait}
              alt={content.counselorName}
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover object-top border border-[#2F5D46]/40 shrink-0"
            />
            <div>
              <p className="text-[11px] text-[#2F5D46] font-medium">
                {content.brandName} · Video · Audio · Chat
              </p>
              <h2
                id="chat-drawer-title"
                className="text-lg font-editorial font-semibold text-[#1E2621] leading-tight"
              >
                {content.counselorName}
              </h2>
              <p className="text-[11px] text-[#526056]">
                Private Consultation Chat & Pre-Session Desk
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#526056] hover:text-[#1E2621] rounded-lg hover:bg-[#E4DFD7]/60 transition-colors cursor-pointer"
            aria-label="Close chat window"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Bar inside Chat */}
        <div className="px-5 py-2.5 bg-white border-b border-[#E4DFD7] flex items-center justify-between gap-2 text-xs">
          <span className="text-[#526056] flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#2F5D46]" />
            <span>Encrypted Chat</span>
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookFromChat('individual-session', 'Live Chat');
              }}
              className="px-2.5 py-1 rounded-md bg-[#2F5D46]/10 text-[#2F5D46] font-medium hover:bg-[#2F5D46] hover:text-white transition-colors cursor-pointer"
            >
              Book Chat
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookFromChat('individual-session', 'Audio Call');
              }}
              className="px-2.5 py-1 rounded-md bg-[#F3EFEA] text-[#1E2621] hover:bg-[#2F5D46] hover:text-white transition-colors cursor-pointer"
            >
              Audio
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookFromChat('individual-session', 'Video Call');
              }}
              className="px-2.5 py-1 rounded-md bg-[#F3EFEA] text-[#1E2621] hover:bg-[#2F5D46] hover:text-white transition-colors cursor-pointer"
            >
              Video
            </button>
          </div>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => {
            const isCounselor = msg.sender === 'counselor';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isCounselor ? 'items-start' : 'items-end'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isCounselor
                      ? 'bg-white border border-[#E4DFD7] text-[#1E2621]'
                      : 'bg-[#2F5D46] text-white'
                  }`}
                >
                  <p>{msg.text}</p>
                  {msg.actionButton && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onBookFromChat(
                          msg.actionButton!.packageId,
                          msg.actionButton!.medium,
                          `Chat inquiry follow-up`
                        );
                      }}
                      className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-[#2F5D46] text-white text-xs font-medium rounded-lg hover:bg-[#244836] transition-all cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{msg.actionButton.label}</span>
                    </button>
                  )}
                </div>
                <span className="text-[10px] text-[#526056] mt-1 px-1 font-tabular">
                  {isCounselor ? content.counselorName : 'You'} · {msg.timestamp}
                </span>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-center gap-2 text-xs text-[#526056] px-2">
              <Sparkles className="w-3.5 h-3.5 text-[#2F5D46]" />
              <span>{content.counselorName}'s desk is typing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-5 py-2.5 bg-[#F3EFEA]/70 border-t border-[#E4DFD7]">
          <p className="text-[11px] text-[#526056] mb-1.5">Quick questions:</p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSendMessage(prompt)}
                className="px-2.5 py-1 bg-white border border-[#E4DFD7] hover:border-[#2F5D46] rounded-lg text-[11px] text-[#1E2621] hover:text-[#2F5D46] transition-all cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input Box */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }}
          className="p-4 bg-white border-t border-[#E4DFD7] flex items-center gap-2"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Write a confidential message..."
            className="flex-1 px-3.5 py-2.5 bg-[#FAF8F5] border border-[#E4DFD7] rounded-xl text-xs sm:text-sm text-[#1E2621] focus:outline-none focus:border-[#2F5D46]"
          />
          <button
            type="submit"
            className="p-2.5 bg-[#2F5D46] text-white rounded-xl hover:bg-[#244836] transition-all cursor-pointer shrink-0"
            aria-label="Send chat message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

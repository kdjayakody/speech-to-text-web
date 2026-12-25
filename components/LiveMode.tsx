import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, decode, decodeAudioData, downsampleTo16000 } from '../utils/audio';
import { TranscriptionMessage } from '../types';
import Visualizer from './Visualizer';
import { Mic, MicOff, AlertCircle } from 'lucide-react';
import { getApiKey } from '../utils/apiKey';

const SYSTEM_INSTRUCTION = `You are a helpful, intelligent assistant capable of understanding and speaking both English and Sinhala fluently. 
When the user speaks in Sinhala, respond in Sinhala. When the user speaks in English, respond in English.
Your primary goal is to have a natural conversation while providing accurate information.`;

const LiveMode: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<TranscriptionMessage[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Audio Context Refs
  const inputAudioContextRef = useRef<AudioContext | null>(null);
  const outputAudioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const sessionPromiseRef = useRef<Promise<any> | null>(null);
  const sessionRef = useRef<any>(null); // To store the actual session object for cleanup

  // Accumulate text for streaming transcription
  const currentInputTranscriptionRef = useRef('');
  const currentOutputTranscriptionRef = useRef('');

  const disconnect = useCallback(async () => {
    if (sessionRef.current) {
      try {
        await sessionRef.current.close();
      } catch (e) {
        console.warn("Error closing session", e);
      }
      sessionRef.current = null;
    }
    
    sessionPromiseRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    if (inputAudioContextRef.current) {
      inputAudioContextRef.current.close();
      inputAudioContextRef.current = null;
    }

    if (outputAudioContextRef.current) {
      outputAudioContextRef.current.close();
      outputAudioContextRef.current = null;
    }
    
    // Stop all playing audio
    sourcesRef.current.forEach(source => source.stop());
    sourcesRef.current.clear();
    nextStartTimeRef.current = 0;

    setIsConnected(false);
  }, []);

  const connect = async () => {
    setError(null);
    try {
      const apiKey = getApiKey();
      if (!apiKey) {
        throw new Error("API key not found. Paste your Gemini API key above, or set GEMINI_API_KEY for local development.");
      }

      // Initialize Audio Contexts
      // We try to request 16k, but browser might give us system default (e.g. 48k)
      inputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      outputAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      
      // Ensure context is running (sometimes it starts suspended)
      if (inputAudioContextRef.current.state === 'suspended') {
        await inputAudioContextRef.current.resume();
      }
      if (outputAudioContextRef.current.state === 'suspended') {
        await outputAudioContextRef.current.resume();
      }

      const outputNode = outputAudioContextRef.current.createGain();
      outputNode.connect(outputAudioContextRef.current.destination);

      // Get Microphone Stream with robust constraints
      const stream = await navigator.mediaDevices.getUserMedia({ 
          audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
              channelCount: 1,
              sampleRate: 16000
          } 
      });
      streamRef.current = stream;

      const ai = new GoogleGenAI({ apiKey });
      
      // Start Session
      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          systemInstruction: SYSTEM_INSTRUCTION,
          inputAudioTranscription: {}, // Enable user transcription
          outputAudioTranscription: {}, // Enable model transcription
        },
        callbacks: {
          onopen: () => {
            console.log("Live Session Opened");
            setIsConnected(true);

            // Setup Audio Processing
            if (!inputAudioContextRef.current || !streamRef.current) return;
            
            const source = inputAudioContextRef.current.createMediaStreamSource(streamRef.current);
            const scriptProcessor = inputAudioContextRef.current.createScriptProcessor(4096, 1, 1);
            
            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const inputSampleRate = inputAudioContextRef.current?.sampleRate || 16000;
              
              // Downsample if the system audio rate is not 16k (Gemini expects 16k)
              const resampledData = downsampleTo16000(inputData, inputSampleRate);
              const pcmBlob = createBlob(resampledData);
              
              // Send audio chunk
              if (sessionPromiseRef.current) {
                sessionPromiseRef.current.then((session) => {
                  session.sendRealtimeInput({ media: pcmBlob });
                });
              }
            };
            
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContextRef.current.destination);
          },
          onmessage: async (message: LiveServerMessage) => {
             // Handle Transcriptions
             if (message.serverContent?.outputTranscription) {
                currentOutputTranscriptionRef.current += message.serverContent.outputTranscription.text;
                // Update "Streaming" model message in UI (optional, but good for UX)
             } else if (message.serverContent?.inputTranscription) {
                currentInputTranscriptionRef.current += message.serverContent.inputTranscription.text;
             }

             // Turn Complete: Commit the messages to the list
             if (message.serverContent?.turnComplete) {
                const userText = currentInputTranscriptionRef.current.trim();
                const modelText = currentOutputTranscriptionRef.current.trim();

                if (userText) {
                    setMessages(prev => [...prev, {
                        id: Date.now().toString() + '-user',
                        role: 'user',
                        text: userText,
                        timestamp: new Date()
                    }]);
                }
                
                if (modelText) {
                    setMessages(prev => [...prev, {
                        id: Date.now().toString() + '-model',
                        role: 'model',
                        text: modelText,
                        timestamp: new Date()
                    }]);
                }

                currentInputTranscriptionRef.current = '';
                currentOutputTranscriptionRef.current = '';
             }

             // Handle Audio Output
             const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
             if (base64Audio && outputAudioContextRef.current) {
                const ctx = outputAudioContextRef.current;
                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, ctx.currentTime);
                
                const audioBuffer = await decodeAudioData(
                    decode(base64Audio),
                    ctx,
                    24000,
                    1
                );

                const source = ctx.createBufferSource();
                source.buffer = audioBuffer;
                source.connect(outputNode);
                
                source.addEventListener('ended', () => {
                    sourcesRef.current.delete(source);
                });

                source.start(nextStartTimeRef.current);
                nextStartTimeRef.current += audioBuffer.duration;
                sourcesRef.current.add(source);
             }

             // Handle Interruptions
             if (message.serverContent?.interrupted) {
                 sourcesRef.current.forEach(src => src.stop());
                 sourcesRef.current.clear();
                 nextStartTimeRef.current = 0;
                 currentOutputTranscriptionRef.current = ''; // Clear stale output
             }
          },
          onclose: () => {
            console.log("Live Session Closed");
            setIsConnected(false);
          },
          onerror: (err) => {
            console.error("Live Session Error", err);
            // Don't show generic errors if it's just a close event masquerading
            if (err instanceof ErrorEvent && err.message === 'close') return;
            setError("Connection interrupted. Please try again.");
            disconnect();
          }
        }
      });

      sessionPromiseRef.current = sessionPromise;
      sessionPromise.then(sess => {
          sessionRef.current = sess;
      });

    } catch (err: any) {
      console.error(err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError' || err.message.includes('Permission denied')) {
        setError("Microphone permission denied. Please allow access in your browser URL bar.");
      } else {
        setError(err.message || "Failed to initialize. Please ensure microphone permissions are granted.");
      }
      setIsConnected(false);
    }
  };

  useEffect(() => {
    // Cleanup on unmount
    return () => {
      disconnect();
    };
  }, [disconnect]);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (messages.length === 0) return;
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex flex-col h-full max-h-[80vh]">
      {/* Control Bar */}
      <div className="flex-none p-6 bg-slate-800 rounded-t-2xl border-b border-slate-700 flex flex-col items-center justify-center gap-4">
        <div className="flex items-center gap-4">
           {!isConnected ? (
             <button
               onClick={connect}
               className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-full font-semibold shadow-lg transition-all transform hover:scale-105"
             >
               <Mic size={20} />
               Start Live Conversation
             </button>
           ) : (
             <button
               onClick={disconnect}
               className="flex items-center gap-2 px-6 py-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/50 rounded-full font-semibold transition-all"
             >
               <MicOff size={20} />
               End Session
             </button>
           )}
        </div>
        
        <Visualizer isActive={isConnected} />
        
        {error && (
            <div className="flex items-center gap-2 text-red-400 text-sm bg-red-900/20 px-4 py-2 rounded-lg border border-red-900/50">
                <AlertCircle size={16} />
                <span>{error}</span>
            </div>
        )}
      </div>

      {/* Messages Area */}
      <div ref={messagesContainerRef} className="flex-grow overflow-y-auto p-6 space-y-4 custom-scrollbar">
        {messages.length === 0 && !isConnected && (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 opacity-50">
                <p>Start a conversation to see transcription here</p>
            </div>
        )}
        
        {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl shadow-sm ${
                    msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none' 
                    : 'bg-slate-700 text-slate-200 rounded-bl-none'
                }`}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    <span className="text-[10px] opacity-50 mt-2 block">
                        {msg.timestamp.toLocaleTimeString()}
                    </span>
                </div>
            </div>
        ))}
      </div>
    </div>
  );
};

export default LiveMode;

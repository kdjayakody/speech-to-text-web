import React, { useState, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { getApiKey } from '../utils/apiKey';

const FileMode: React.FC = () => {
  const [transcription, setTranscription] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Reset state
    setTranscription('');
    setError(null);
    setIsLoading(true);

    try {
      const apiKey = getApiKey();
      if (!apiKey) throw new Error("API key missing. Paste your Gemini API key above, or set GEMINI_API_KEY for local development.");

      // Validate file size (Client-side limit mostly for browser memory)
      if (file.size > 20 * 1024 * 1024) {
        throw new Error("File too large. Please upload files under 20MB for this demo.");
      }

      // Convert file to base64
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => {
            const result = reader.result as string;
            // Remove the Data URL prefix (e.g., "data:audio/mp3;base64,")
            const base64 = result.split(',')[1];
            resolve(base64);
        };
        reader.onerror = error => reject(error);
      });

      const ai = new GoogleGenAI({ apiKey });
      
      const prompt = `Please transcribe the following ${file.type.startsWith('video') ? 'video' : 'audio'} file. 
      The content may be in English or Sinhala. Detect the language accurately.
      Provide a clear, well-formatted transcription. 
      If there are multiple speakers, label them as 'Speaker 1', 'Speaker 2', etc. if possible.
      If it is Sinhala, use Sinhala script.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
            parts: [
                { text: prompt },
                {
                    inlineData: {
                        mimeType: file.type,
                        data: base64Data
                    }
                }
            ]
        }
      });

      setTranscription(response.text || "No transcription generated.");

    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to process file.");
    } finally {
      setIsLoading(false);
      // Reset input so same file can be selected again if needed
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const triggerInput = () => fileInputRef.current?.click();

  return (
    <div className="flex flex-col h-full space-y-6">
      <div className="bg-slate-800 rounded-2xl p-8 border border-slate-700 text-center transition-all hover:border-blue-500/50 group cursor-pointer" onClick={triggerInput}>
         <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            accept="audio/*,video/*" 
            className="hidden" 
         />
         
         <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
             {isLoading ? (
                 <Loader2 className="animate-spin text-blue-400" size={32} />
             ) : (
                 <Upload className="text-blue-400" size={32} />
             )}
         </div>
         
         <h3 className="text-xl font-semibold text-white mb-2">
            {isLoading ? 'Processing Media...' : 'Upload Audio or Video'}
         </h3>
         <p className="text-slate-400 text-sm max-w-md mx-auto">
            Support for MP3, WAV, MP4, WEBM. <br/>
            English & Sinhala detection enabled.
         </p>
      </div>

      {error && (
        <div className="p-4 bg-red-900/20 border border-red-900/50 rounded-lg text-red-400 text-sm text-center">
            {error}
        </div>
      )}

      {transcription && (
        <div className="flex-grow bg-slate-900/50 rounded-2xl p-6 border border-slate-700/50 overflow-y-auto">
            <div className="flex items-center gap-2 mb-4 text-green-400">
                <CheckCircle2 size={18} />
                <span className="text-sm font-semibold uppercase tracking-wider">Transcription Complete</span>
            </div>
            <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-line leading-7 font-light">
                {transcription}
            </div>
        </div>
      )}
    </div>
  );
};

export default FileMode;

import React, { useState, useEffect } from 'react';
import { Upload, RotateCcw, Download, Palette, Layout } from 'lucide-react';
import { ComparisonSlider } from './components/ComparisonSlider';
import { ChatInterface } from './components/ChatInterface';
import { generateRoomRestyle, editRoomImage, chatWithDesignExpert } from './services/geminiService';
import { Message, Role, PREDEFINED_STYLES, COLOR_TONES, DesignOption } from './types';

function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatHistory, setChatHistory] = useState<Message[]>([]);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [selectedTone, setSelectedTone] = useState<string | null>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOriginalImage(reader.result as string);
        setGeneratedImage(null);
        setChatHistory([]);
        setSelectedStyle(null);
        setSelectedTone(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerGeneration = async (styleId: string | null, toneId: string | null) => {
    if (!originalImage || isGenerating) return;

    const style = PREDEFINED_STYLES.find(s => s.id === (styleId || selectedStyle));
    const tone = COLOR_TONES.find(t => t.id === (toneId || selectedTone));

    if (!style && !tone) return;

    setIsGenerating(true);
    const comboName = [style?.name, tone?.name].filter(Boolean).join(' + ');
    
    setChatHistory(prev => [...prev, { role: Role.MODEL, text: `Applying ${comboName} to your space...` }]);

    try {
      const combinedPrompt = `${style?.prompt || ''} ${tone ? `with a ${tone.prompt} color palette` : ''}`.trim();
      const resultImage = await generateRoomRestyle(originalImage, combinedPrompt);
      setGeneratedImage(resultImage);
    } catch (error) {
      setChatHistory(prev => [...prev, { role: Role.MODEL, text: "Design generation failed. Please try again.", isError: true }]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStyleSelect = (id: string) => {
    const newStyle = selectedStyle === id ? null : id;
    setSelectedStyle(newStyle);
    if (newStyle || selectedTone) triggerGeneration(newStyle, selectedTone);
  };

  const handleToneSelect = (id: string) => {
    const newTone = selectedTone === id ? null : id;
    setSelectedTone(newTone);
    if (selectedStyle || newTone) triggerGeneration(selectedStyle, newTone);
  };

  const handleChatMessage = async (text: string, mode: 'chat' | 'edit') => {
    if (!originalImage && mode === 'edit') {
       setChatHistory(prev => [...prev, { role: Role.USER, text }, { role: Role.MODEL, text: "Upload an image first to edit.", isError: true }]);
       return;
    }
    const userMsg: Message = { role: Role.USER, text };
    setChatHistory(prev => [...prev, userMsg]);
    setIsGenerating(true);
    try {
      if (mode === 'edit') {
        const sourceImage = generatedImage || originalImage;
        if (!sourceImage) throw new Error("No image");
        const newImage = await editRoomImage(sourceImage, text);
        setGeneratedImage(newImage);
        setChatHistory(prev => [...prev, { role: Role.MODEL, text: `I've adjusted the room based on: "${text}"` }]);
      } else {
        const contextImage = generatedImage || originalImage;
        const responseText = await chatWithDesignExpert(contextImage, chatHistory, text);
        setChatHistory(prev => [...prev, { role: Role.MODEL, text: responseText }]);
      }
    } catch (error) {
      setChatHistory(prev => [...prev, { role: Role.MODEL, text: "Error processing request.", isError: true }]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (generatedImage) {
      const link = document.createElement('a');
      link.href = generatedImage;
      link.download = 'lumina-design.png';
      link.click();
    }
  };

  return (
    <div className="flex h-screen w-full bg-slate-950 overflow-hidden text-slate-200">
      <div className="flex-1 flex flex-col h-full relative">
        <div className="h-16 border-b border-slate-800 flex items-center justify-between px-6 bg-slate-900/80 backdrop-blur-md z-20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-emerald-500/20">L</div>
            <h1 className="text-lg font-bold tracking-tight text-white">Lumina <span className="text-slate-500 font-medium">by RAZAHANG Co.</span></h1>
          </div>
          <div className="flex items-center gap-3">
             {originalImage && (
              <button onClick={() => { setGeneratedImage(null); setSelectedStyle(null); setSelectedTone(null); }} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition"><RotateCcw size={18} /></button>
             )}
             {generatedImage && (
               <button onClick={handleDownload} className="flex items-center gap-2 text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg transition shadow-lg shadow-blue-600/20"><Download size={14} /> Save Design</button>
             )}
          </div>
        </div>

        <div className="flex-1 p-6 flex flex-col items-center justify-center relative min-h-0 overflow-hidden">
          {!originalImage ? (
            <div className="w-full max-w-lg p-12 border-2 border-dashed border-slate-800 rounded-3xl bg-slate-900/30 flex flex-col items-center justify-center text-center hover:border-emerald-500/40 hover:bg-slate-900/50 transition cursor-pointer group relative">
              <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
              <div className="w-20 h-20 bg-slate-800 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-emerald-500/10 transition duration-500">
                <Upload className="w-8 h-8 text-emerald-400" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Start Your Makeover</h3>
              <p className="text-slate-400">Upload a photo of any room to begin the transformation.</p>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col max-h-full max-w-5xl mx-auto">
              <div className="flex-1 relative min-h-0 bg-slate-900 rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
                {generatedImage ? <ComparisonSlider beforeImage={originalImage} afterImage={generatedImage} /> : <img src={originalImage} alt="Original" className="w-full h-full object-contain bg-slate-950" />}
                {isGenerating && (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md z-30 flex items-center justify-center flex-col gap-6">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-emerald-500/20 rounded-full"></div>
                      <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin absolute inset-0"></div>
                    </div>
                    <div className="text-center">
                      <p className="text-white text-lg font-bold animate-pulse">Reimagining Space...</p>
                      <p className="text-slate-400 text-sm mt-1">Lumina is generating your custom render</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Selection Controls */}
              <div className="mt-6 flex flex-col gap-4">
                {/* Styles */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1"><Layout size={10} /> Choose Style</div>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {PREDEFINED_STYLES.map((style) => (
                      <button
                        key={style.id}
                        onClick={() => handleStyleSelect(style.id)}
                        disabled={isGenerating}
                        className={`flex-none px-4 py-2 rounded-full text-xs font-semibold border transition-all ${selectedStyle === style.id ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-600/30' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                      >
                        {style.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Tones */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1"><Palette size={10} /> Select Color Tone</div>
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {COLOR_TONES.map((tone) => (
                      <button
                        key={tone.id}
                        onClick={() => handleToneSelect(tone.id)}
                        disabled={isGenerating}
                        className={`flex-none px-4 py-2 rounded-full text-xs font-semibold border transition-all ${selectedTone === tone.id ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-600/30' : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'}`}
                      >
                        {tone.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="w-[380px] flex-none border-l border-slate-800 bg-slate-900 shadow-2xl hidden lg:block">
        <ChatInterface chatHistory={chatHistory} onSendMessage={handleChatMessage} isProcessing={isGenerating} />
      </div>
    </div>
  );
}

export default App;

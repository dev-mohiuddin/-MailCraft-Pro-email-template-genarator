
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { TEMPLATE_CATEGORIES, EMAIL_RULES } from './constants';
import { EmailConfig, PreviewMode, SAFE_FONTS, EMAIL_CATEGORIES } from './types';
import { generateProfessionalEmail } from './services/geminiService';
import RuleCard from './components/RuleCard';

const BRAND_PRESETS = [
  { name: 'Classic Blue', color: '#2563eb' },
  { name: 'Luxury Gold', color: '#d4af37' },
  { name: 'Eco Green', color: '#059669' },
  { name: 'Modern Dark', color: '#1e293b' },
  { name: 'Ruby Red', color: '#be123c' },
  { name: 'Royal Purple', color: '#7c3aed' },
];

const App: React.FC = () => {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [userPrompt, setUserPrompt] = useState('');
  const [referenceImg, setReferenceImg] = useState<{ data: string; mimeType: string } | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [config, setConfig] = useState<EmailConfig>({
    category: 'general',
    heading: 'Professional Document Request',
    body: 'Mohammed Rahman has sent a document for you to sign. Once ready, please click on the link below.',
    ctaText: 'View Document',
    ctaLink: 'https://sign.example.com/verify',
    primaryColor: '#2563eb',
    fontFamily: SAFE_FONTS[0],
    logoUrl: '',
    bannerUrl: '',
    bannerWidth: '600',
    bannerHeight: '300',
    footerText: 'Kind regards, Amaanah. © 2024. All rights reserved.'
  });

  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop');
  const [editableHtml, setEditableHtml] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Cropping States
  const [showCropModal, setShowCropModal] = useState(false);
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [cropZoom, setCropZoom] = useState(1);
  const [cropPosition, setCropPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const refFileInputRef = useRef<HTMLInputElement>(null);

  const processHtml = useCallback((html: string, currentConfig: EmailConfig) => {
    let result = html;
    
    const hasBanner = currentConfig.bannerUrl && currentConfig.bannerUrl.length > 0;
    if (!hasBanner) {
      result = result.replace(/<!-- BANNER_START -->[\s\S]*?<!-- BANNER_END -->/g, '');
    } else {
      result = result.replace(/BANNER_IMAGE_HERE/g, currentConfig.bannerUrl);
    }

    const hasLogo = currentConfig.logoUrl && currentConfig.logoUrl.length > 0;
    if (!hasLogo) {
      result = result.replace(/<!-- LOGO_START -->[\s\S]*?<!-- LOGO_END -->/g, '');
    } else {
      result = result.replace(/LOGO_IMAGE_HERE/g, currentConfig.logoUrl);
    }

    return result;
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setRawImage(reader.result as string);
        setCropZoom(1);
        setCropPosition({ x: 0, y: 0 });
        setShowCropModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReferenceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReferenceImg({
          data: reader.result as string,
          mimeType: file.type
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const executeCrop = () => {
    if (!canvasRef.current || !rawImage) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      const targetWidth = parseInt(config.bannerWidth) || 600;
      const targetHeight = parseInt(config.bannerHeight) || 300;
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
        
        const baseScale = Math.max(targetWidth / img.width, targetHeight / img.height);
        const finalScale = baseScale * cropZoom;
        const drawWidth = img.width * finalScale;
        const drawHeight = img.height * finalScale;
        const centerX = (targetWidth - drawWidth) / 2;
        const centerY = (targetHeight - drawHeight) / 2;
        
        ctx.drawImage(img, centerX + cropPosition.x, centerY + cropPosition.y, drawWidth, drawHeight);
      }
      
      const croppedBase64 = canvas.toDataURL('image/jpeg', 0.9);
      setConfig(prev => ({ ...prev, bannerUrl: croppedBase64 }));
      setShowCropModal(false);
      setRawImage(null);
    };
    img.src = rawImage;
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - cropPosition.x, y: e.clientY - cropPosition.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setCropPosition({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleInputChange = (field: keyof EmailConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(editableHtml);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const html = await generateProfessionalEmail(
        config, 
        config.category, 
        userPrompt, 
        referenceImg || undefined
      );
      const processed = processHtml(html, config);
      setEditableHtml(processed);
      if (window.innerWidth < 1024) {
        document.getElementById('preview-section')?.scrollIntoView({ behavior: 'smooth' });
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const t = {
    en: {
      title: "MailCraft Pro",
      editor: "Editor",
      subtitle: "Customize your professional campaign",
      magicTitle: "AI Magic Instructions",
      magicPlaceholder: "Describe your template (e.g., 'Make it look like a luxury watch brand newsletter with dark theme')",
      heading: "Email Heading",
      body: "Message Body",
      btnText: "Button Text",
      btnLink: "Button Link",
      banner: "Banner Settings",
      dimensions: "Dimensions (W x H)",
      upload: "UPLOAD & CROP",
      generate: "Generate Template",
      generating: "Engineering...",
      desktop: "Desktop",
      mobile: "Mobile",
      code: "Source",
      reset: "Back",
      copy: "Copy Code",
      copied: "Copied!",
      category: "Template Type",
      themeColor: "Brand Identity",
      cropInstruction: "Drag to pan, slider to zoom",
      applyCrop: "Finalize & Crop",
      refImage: "Add Visual Reference",
      removeRef: "Remove Reference"
    },
    bn: {
      title: "মেইলক্রাফট প্রো",
      editor: "এডিটর",
      subtitle: "আপনার প্রফেশনাল ক্যাম্পেইন সাজান",
      magicTitle: "এআই ম্যাজিক ইন্সট্রাকশন",
      magicPlaceholder: "আপনার টেমপ্লেটটি কেমন হবে তা বর্ণনা করুন (যেমন: 'এটি একটি লাক্সারি ঘড়ির ব্র্যান্ডের মতো ডার্ক থিমে তৈরি করুন')",
      heading: "ইমেইল হেডিং",
      body: "মেসেজ বডি",
      btnText: "বাটন টেক্সট",
      btnLink: "বাটন লিংক",
      banner: "ব্যানার সেটিংস",
      dimensions: "সাইজ (প্রস্থ x উচ্চতা)",
      upload: "আপলোড এবং ক্রপ",
      generate: "টেমপ্লেট তৈরি করুন",
      generating: "তৈরি হচ্ছে...",
      desktop: "ডেস্কটপ",
      mobile: "মোবাইল",
      code: "সোর্স কোড",
      reset: "ফিরে যান",
      copy: "কোড কপি করুন",
      copied: "কপি হয়েছে!",
      category: "টেমপ্লেট ধরণ",
      themeColor: "ব্র্যান্ড আইডেন্টিটি",
      cropInstruction: "ড্র্যাগ করে সরান, স্লাইডার দিয়ে জুম করুন",
      applyCrop: "ক্রপ সম্পন্ন করুন",
      refImage: "ভিজ্যুয়াল রেফারেন্স যোগ করুন",
      removeRef: "রেফারেন্স মুছে ফেলুন"
    }
  };

  const currentLang = t[lang];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-900 font-sans">
      <nav className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <i className="fas fa-paper-plane text-white text-sm"></i>
          </div>
          <span className="font-bold text-xl text-slate-800 tracking-tight">{currentLang.title}</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex bg-slate-100 p-1 rounded-lg">
            {(['en', 'bn'] as const).map(l => (
              <button 
                key={l}
                onClick={() => setLang(l)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${lang === l ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500'}`}
              >{l === 'en' ? 'EN' : 'বাংলা'}</button>
            ))}
          </div>
          {editableHtml && (
            <button 
              onClick={() => {
                const blob = new Blob([editableHtml], { type: 'text/html' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'email.html';
                a.click();
              }}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-lg hover:bg-blue-700 transition-all flex items-center gap-2"
            >
              <i className="fas fa-download"></i>
              <span className="hidden sm:inline">Save HTML</span>
            </button>
          )}
        </div>
      </nav>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className="w-full lg:w-[420px] bg-white border-r border-slate-200 p-6 space-y-6 overflow-y-auto custom-scrollbar">
          <header className="flex justify-between items-center">
            <div>
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">{currentLang.editor}</h3>
              <p className="text-xs text-slate-500">{currentLang.subtitle}</p>
            </div>
            {editableHtml && (
              <button onClick={() => { setEditableHtml(''); setUserPrompt(''); setReferenceImg(null); }} className="text-[10px] font-bold text-blue-600 uppercase hover:underline">
                {currentLang.reset}
              </button>
            )}
          </header>
          
          <div className="space-y-5">
            {/* Category & Color Section */}
            <div className="space-y-4 border-b border-slate-100 pb-5">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{currentLang.category}</label>
                <div className="grid grid-cols-2 gap-2">
                  {EMAIL_CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => handleInputChange('category', cat.id)}
                      className={`p-2 text-[11px] font-bold rounded-lg border transition-all text-left ${config.category === cat.id ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-500 hover:border-slate-300'}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">{currentLang.themeColor}</label>
                <div className="flex flex-wrap gap-2 mb-2">
                   {BRAND_PRESETS.map(preset => (
                     <button
                       key={preset.color}
                       onClick={() => handleInputChange('primaryColor', preset.color)}
                       title={preset.name}
                       className={`w-6 h-6 rounded-full border-2 transition-transform hover:scale-110 active:scale-90 ${config.primaryColor === preset.color ? 'border-slate-800 ring-2 ring-slate-100' : 'border-transparent'}`}
                       style={{ backgroundColor: preset.color }}
                     />
                   ))}
                </div>
                <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-2">
                  <input 
                    type="color" 
                    value={config.primaryColor} 
                    onChange={e => handleInputChange('primaryColor', e.target.value)}
                    className="w-10 h-10 rounded-lg border-0 cursor-pointer p-0 overflow-hidden bg-transparent"
                  />
                  <input
                    type="text"
                    value={config.primaryColor}
                    onChange={e => handleInputChange('primaryColor', e.target.value)}
                    className="flex-1 bg-transparent text-sm font-mono text-slate-700 outline-none uppercase"
                  />
                </div>
              </div>
            </div>

            {/* MAGIC PROMPT SECTION with Reference Image */}
            <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100 space-y-3 shadow-inner">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <i className="fas fa-wand-magic-sparkles text-indigo-600 text-xs"></i>
                  <label className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">{currentLang.magicTitle}</label>
                </div>
                <button 
                  onClick={() => refFileInputRef.current?.click()}
                  className="text-[9px] font-bold bg-white text-indigo-600 px-2 py-1 rounded-md border border-indigo-200 hover:bg-indigo-100 transition-all flex items-center gap-1"
                >
                  <i className="fas fa-image"></i>
                  {referenceImg ? 'Change' : 'Add Image'}
                </button>
                <input ref={refFileInputRef} type="file" accept="image/*" onChange={handleReferenceUpload} className="hidden" />
              </div>

              <div className="relative">
                <textarea 
                  value={userPrompt}
                  onChange={e => setUserPrompt(e.target.value)}
                  className="w-full h-24 p-3 bg-white border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none text-xs text-slate-900 resize-none leading-relaxed placeholder:text-indigo-300" 
                  placeholder={currentLang.magicPlaceholder}
                />
              </div>

              {referenceImg && (
                <div className="flex items-center gap-3 bg-white/50 p-2 rounded-xl border border-indigo-100">
                  <div className="w-12 h-12 rounded-lg overflow-hidden border border-indigo-200">
                    <img src={referenceImg.data} className="w-full h-full object-cover" alt="Ref" />
                  </div>
                  <div className="flex-1">
                    <p className="text-[9px] font-black text-indigo-800 uppercase tracking-tighter">Visual Reference Active</p>
                    <button onClick={() => setReferenceImg(null)} className="text-[9px] text-red-500 font-bold hover:underline">
                      {currentLang.removeRef}
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">{currentLang.heading}</label>
              <input type="text" value={config.heading} onChange={e => handleInputChange('heading', e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm text-slate-900" />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">{currentLang.body}</label>
              <textarea value={config.body} onChange={e => handleInputChange('body', e.target.value)} className="w-full h-32 p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-sm text-slate-900 resize-none leading-relaxed" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">{currentLang.btnText}</label>
                <input type="text" value={config.ctaText} onChange={e => handleInputChange('ctaText', e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase tracking-wider">{currentLang.btnLink}</label>
                <input type="text" value={config.ctaLink} onChange={e => handleInputChange('ctaLink', e.target.value)} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 outline-none font-mono" />
              </div>
            </div>

            <div className="space-y-4 border-t border-slate-100 pt-4">
              <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block mb-2">{currentLang.banner}</label>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400">WIDTH (PX)</span>
                  <input type="number" value={config.bannerWidth} onChange={e => handleInputChange('bannerWidth', e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900" />
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-slate-400">HEIGHT (PX)</span>
                  <input type="number" value={config.bannerHeight} onChange={e => handleInputChange('bannerHeight', e.target.value)} className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-900" />
                </div>
              </div>

              <div onClick={() => fileInputRef.current?.click()} className="group relative w-full h-32 border-2 border-dashed border-slate-200 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-all overflow-hidden bg-slate-50">
                {config.bannerUrl ? (
                  <div className="relative w-full h-full group">
                    <img src={config.bannerUrl} className="w-full h-full object-cover" alt="Banner Preview" />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                       <i className="fas fa-arrows-up-down-left-right text-white"></i>
                       <p className="text-white text-[10px] font-black uppercase tracking-widest">Re-crop Image</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center">
                    <i className="fas fa-image text-slate-300 text-xl mb-1"></i>
                    <p className="text-[10px] font-bold text-slate-400 tracking-wider">{currentLang.upload}</p>
                  </div>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              {config.bannerUrl && (
                <button onClick={(e) => { e.stopPropagation(); setConfig(prev => ({...prev, bannerUrl: ''})); }} className="text-[10px] text-red-500 font-bold uppercase tracking-widest hover:underline block mx-auto">Remove Banner</button>
              )}
            </div>

            <button onClick={handleGenerate} disabled={isGenerating} className={`w-full py-4 rounded-xl font-bold text-sm text-white transition-all transform active:scale-95 ${isGenerating ? 'bg-slate-400' : 'bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-200'}`}>
              {isGenerating ? currentLang.generating : currentLang.generate}
            </button>
          </div>
        </aside>

        {/* Main Area */}
        <main id="preview-section" className="flex-1 bg-slate-100 p-4 md:p-8 flex flex-col items-center overflow-y-auto">
          {!editableHtml && !isGenerating ? (
            <div className="w-full max-w-5xl space-y-12 py-10">
              <div className="text-center space-y-4">
                <h1 className="text-5xl font-black text-slate-800 tracking-tight">Email Marketing Suite</h1>
                <p className="text-slate-500 max-w-2xl mx-auto text-lg">Generate high-converting, responsive HTML email templates using AI and direct controls.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {EMAIL_RULES.map((rule, idx) => <RuleCard key={idx} rule={rule} language={lang} />)}
              </div>
            </div>
          ) : (
            <div className="w-full max-w-5xl flex flex-col bg-white rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden mb-10 h-[calc(100vh-140px)] min-h-[850px]">
              <div className="bg-slate-50 border-b border-slate-200 p-4 flex justify-center gap-3 shrink-0">
                {(['desktop', 'mobile', 'code'] as const).map(mode => (
                  <button 
                    key={mode}
                    onClick={() => setPreviewMode(mode)}
                    className={`px-5 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-2 ${previewMode === mode ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:bg-slate-200'}`}
                  >
                    <i className={`fas ${mode === 'desktop' ? 'fa-desktop' : mode === 'mobile' ? 'fa-mobile-alt' : 'fa-code'}`}></i>
                    {currentLang[mode]}
                  </button>
                ))}
              </div>

              <div className="flex-1 bg-slate-200/40 flex justify-center p-6 overflow-hidden relative">
                {isGenerating ? (
                  <div className="flex flex-col items-center justify-center h-full space-y-6 w-full">
                    <div className="relative w-16 h-16">
                      <div className="absolute inset-0 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                      <div className="absolute inset-2 border-4 border-blue-400 border-b-transparent rounded-full animate-spin-slow"></div>
                    </div>
                    <p className="text-xs font-bold text-blue-600 animate-pulse uppercase tracking-widest">{currentLang.generating}</p>
                  </div>
                ) : (
                  <>
                    {previewMode === 'code' ? (
                      <div className="w-full h-full bg-[#0f172a] rounded-2xl overflow-hidden flex flex-col shadow-2xl">
                        <div className="bg-slate-800 px-4 py-2 flex items-center justify-between shrink-0">
                          <div className="flex items-center gap-2">
                             <div className="w-3 h-3 rounded-full bg-red-500"></div>
                             <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                             <div className="w-3 h-3 rounded-full bg-green-500"></div>
                             <span className="ml-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">template.html</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={handleCopyCode}
                              className={`flex items-center gap-2 px-3 py-1 rounded-md text-[10px] font-bold transition-all ${isCopied ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20'}`}
                            >
                              <i className={`fas ${isCopied ? 'fa-check' : 'fa-copy'}`}></i>
                              {isCopied ? currentLang.copied : currentLang.copy}
                            </button>
                            <span className="text-[10px] text-slate-500 font-semibold italic">Live Editor</span>
                          </div>
                        </div>
                        <textarea
                          value={editableHtml}
                          onChange={(e) => setEditableHtml(e.target.value)}
                          className="flex-1 w-full bg-transparent text-emerald-400 p-8 font-mono text-[13px] outline-none resize-none leading-relaxed custom-scrollbar selection:bg-emerald-500/30"
                          spellCheck={false}
                          autoFocus
                        />
                      </div>
                    ) : (
                      <div className={`flex justify-center w-full h-full transition-all duration-700 ${previewMode === 'mobile' ? 'items-center' : ''}`}>
                         <iframe 
                          srcDoc={editableHtml}
                          className={`bg-white shadow-2xl transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] border-0 ${previewMode === 'mobile' ? 'w-[375px] h-[667px] rounded-[3.5rem] border-[14px] border-slate-900' : 'w-full h-full rounded-2xl'}`}
                          title="Email Preview"
                        />
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* REFINED Interactive Crop Modal */}
      {showCropModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-4">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-3xl w-full space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-800 tracking-tight">Interactive Crop</h2>
                <p className="text-slate-500 text-sm font-medium">{currentLang.cropInstruction}</p>
              </div>
              <button onClick={() => setShowCropModal(false)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 hover:text-slate-600 transition-colors">
                <i className="fas fa-times text-xl"></i>
              </button>
            </div>
            
            <div 
              className="relative bg-slate-900 rounded-3xl overflow-hidden flex items-center justify-center min-h-[400px] border-4 border-slate-200 cursor-move"
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
            >
               <div 
                 className="absolute transition-transform duration-75 select-none pointer-events-none"
                 style={{
                   transform: `translate(${cropPosition.x}px, ${cropPosition.y}px) scale(${cropZoom})`,
                 }}
               >
                 <img src={rawImage || ''} className="max-w-none w-[500px]" alt="Source" draggable={false} />
               </div>

               <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div 
                    className="border-2 border-blue-500 shadow-[0_0_0_9999px_rgba(15,23,42,0.85)] z-10"
                    style={{
                      width: 'min(90%, 500px)',
                      aspectRatio: `${config.bannerWidth} / ${config.bannerHeight}`
                    }}
                  >
                    <div className="absolute top-2 left-2 bg-blue-500 text-white text-[9px] px-2 py-0.5 font-black rounded-sm uppercase tracking-widest">Crop Area</div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-30">
                       <div className="w-full h-px bg-white/50"></div>
                       <div className="w-px h-full bg-white/50 absolute"></div>
                    </div>
                  </div>
               </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Zoom Level</span>
                   <span className="text-xs font-bold text-blue-600">{(cropZoom * 100).toFixed(0)}%</span>
                </div>
                <input 
                  type="range" 
                  min="1" 
                  max="4" 
                  step="0.01" 
                  value={cropZoom} 
                  onChange={e => setCropZoom(parseFloat(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => setShowCropModal(false)}
                  className="flex-1 py-4 bg-slate-100 text-slate-600 rounded-2xl font-bold text-sm hover:bg-slate-200 transition-all active:scale-95"
                >Cancel</button>
                <button 
                  onClick={executeCrop}
                  className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold text-sm hover:bg-blue-700 transition-all shadow-xl shadow-blue-200 active:scale-95 flex items-center justify-center gap-2"
                >
                  <i className="fas fa-crop-simple"></i>
                  {currentLang.applyCrop}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Canvas for Cropping */}
      <canvas ref={canvasRef} className="hidden" />
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 10px;
          height: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.03);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.1);
          border-radius: 10px;
          border: 2px solid #fff;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.2);
        }
        .animate-spin-slow {
          animation: spin 3s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default App;

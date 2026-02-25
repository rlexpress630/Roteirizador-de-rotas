import React, { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import { Button, Input, Card } from '../components/UIComponents';
import { Camera, Save, ArrowLeft, PenTool, Eraser, CheckCircle, AlertTriangle, Maximize2, X, ZoomIn, ZoomOut, Phone } from 'lucide-react';

const ProofOfDelivery = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deliveries, completeDelivery } = useDelivery();
  const delivery = deliveries.find(d => d.id === id);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Signature Refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawing = useRef(false);
  const hasSignature = useRef(false);

  const [receiverName, setReceiverName] = useState('');
  const [receiverDoc, setReceiverDoc] = useState('');
  const [receiverPhone, setReceiverPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  // UX States
  const [isSaving, setIsSaving] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Zoom Modal State
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);

  // Initialize Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      // Set actual resolution to match display size for sharpness
      canvas.width = rect.width;
      canvas.height = rect.height;
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
    }
  }, []);

  // --- Signature Logic ---
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;
    
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = (e as React.MouseEvent).clientX;
      clientY = (e as React.MouseEvent).clientY;
    }
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (e.cancelable) e.preventDefault(); // Prevent scrolling on touch
    isDrawing.current = true;
    const { x, y } = getCoordinates(e);
    
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing.current) return;
    if (e.cancelable) e.preventDefault();
    
    const { x, y } = getCoordinates(e);
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) {
      ctx.lineTo(x, y);
      ctx.stroke();
      hasSignature.current = true;
    }
  };

  const stopDrawing = () => {
    isDrawing.current = false;
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      hasSignature.current = false;
    }
  };

  // --- Zoom Logic ---
  const handleZoomIn = () => setZoomScale(prev => Math.min(prev + 0.5, 4));
  const handleZoomOut = () => setZoomScale(prev => Math.max(prev - 0.5, 1));
  const closeZoomModal = () => {
    setIsZoomOpen(false);
    setZoomScale(1);
  };

  if (!delivery) return <div className="p-6 text-center">Entrega não encontrada.</div>;

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPhoto(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!receiverName || !photo) {
      return;
    }

    setIsSaving(true);

    // Simulate delay for smooth UX
    await new Promise(resolve => setTimeout(resolve, 800));

    // Get signature base64 if it exists
    let signatureUrl = undefined;
    if (hasSignature.current && canvasRef.current) {
      signatureUrl = canvasRef.current.toDataURL('image/png');
    }

    completeDelivery(delivery.id, {
      receiverName,
      receiverDoc,
      receiverPhone,
      photoUrl: photo,
      notes: notes,
      signatureUrl
    });

    setIsSaving(false);
    setIsSuccess(true);

    // Pass state to History page to trigger the share modal after short delay
    setTimeout(() => {
        navigate('/history', { state: { newDeliveryId: delivery.id } });
    }, 1000);
  };

  const isValid = !!(receiverName && photo);

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-dark-bg">
      {/* Header */}
      <div className="flex items-center gap-4 p-6 pb-2 bg-white dark:bg-dark-surface shadow-sm z-10">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10">
          <ArrowLeft className="w-6 h-6 dark:text-white" />
        </button>
        <div>
          <h1 className="text-xl font-bold dark:text-white leading-tight">Confirmar Entrega</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">Preencha os dados do recebimento</p>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-6 pb-32">
        <Card className="mb-6 bg-white dark:bg-dark-surface border-l-4 border-l-primary">
          <p className="text-xs text-gray-500 font-bold uppercase mb-1">Cliente</p>
          <h2 className="text-lg font-bold dark:text-white">{delivery.customerName}</h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">{delivery.address.fullAddress}</p>
        </Card>

        <form id="proof-form" onSubmit={handleSubmit} className="flex flex-col space-y-6">
          
          {/* Photo Section */}
          <div className="space-y-2">
            <span className="text-sm font-semibold text-gray-600 dark:text-gray-400 flex items-center justify-between">
              Foto do Comprovante <span className="text-xs text-red-500 font-normal">*Obrigatório</span>
            </span>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              capture="environment"
              onChange={handlePhoto} 
            />
            
            {!photo ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-40 rounded-2xl border-2 border-dashed border-gray-300 dark:border-dark-border flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-gray-50 dark:hover:bg-white/5 bg-white dark:bg-dark-surface group active:scale-98"
              >
                <div className="p-4 bg-gray-100 dark:bg-white/10 rounded-full mb-3 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <Camera className="w-8 h-8 text-gray-400 group-hover:text-primary" />
                </div>
                <span className="text-sm font-medium text-gray-500 group-hover:text-primary">
                  Toque para tirar foto
                </span>
              </div>
            ) : (
              <div className="relative rounded-2xl overflow-hidden shadow-lg group bg-gray-100 dark:bg-black/30">
                 <img src={photo} alt="Proof Preview" className="w-full h-48 object-cover" />
                 
                 {/* Action Overlay */}
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-[2px]">
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="bg-white text-black px-4 py-2 rounded-full text-xs font-bold flex items-center hover:bg-gray-100 active:scale-95 transition-transform"
                    >
                      <Camera className="w-4 h-4 mr-2" /> Trocar
                    </button>
                    <button 
                      type="button"
                      onClick={() => setIsZoomOpen(true)}
                      className="bg-primary text-white px-4 py-2 rounded-full text-xs font-bold flex items-center hover:bg-red-700 active:scale-95 transition-transform"
                    >
                      <Maximize2 className="w-4 h-4 mr-2" /> Ampliar
                    </button>
                 </div>
                 
                 <div className="absolute top-2 right-2 bg-green-500 text-white p-1.5 rounded-full shadow-md">
                    <CheckCircle className="w-4 h-4" />
                 </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <Input 
              label="Quem recebeu? *" 
              value={receiverName} 
              onChange={e => setReceiverName(e.target.value)}
              placeholder="Nome completo do recebedor"
              required
              className={!receiverName ? "border-red-200" : "border-green-200"}
            />
            
            <div className="grid grid-cols-2 gap-3">
              <Input 
                label="Documento (Opcional)" 
                value={receiverDoc} 
                onChange={e => setReceiverDoc(e.target.value)}
                placeholder="RG/CPF"
              />
              <Input 
                label="Telefone (Opcional)" 
                value={receiverPhone} 
                onChange={e => setReceiverPhone(e.target.value)}
                placeholder="(00) 00000"
                type="tel"
              />
            </div>
          </div>

          {/* Signature Section */}
          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <label className="text-sm font-semibold text-gray-600 dark:text-gray-400 flex items-center">
                <PenTool className="w-4 h-4 mr-1.5" /> Assinatura Digital
              </label>
              <button 
                type="button" 
                onClick={clearSignature} 
                className="text-xs text-red-500 hover:underline flex items-center"
              >
                <Eraser className="w-3 h-3 mr-1" /> Limpar
              </button>
            </div>
            <div className="border border-gray-200 dark:border-dark-border rounded-xl bg-white overflow-hidden relative shadow-sm h-40 touch-none">
              <canvas
                ref={canvasRef}
                className="w-full h-full block cursor-crosshair touch-none"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
              {!hasSignature.current && !isDrawing.current && (
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40">
                    <span className="text-gray-400 text-sm font-handwriting italic">Assine aqui...</span>
                 </div>
              )}
            </div>
          </div>

          <Input 
            label="Observações" 
            value={notes} 
            onChange={e => setNotes(e.target.value)}
            placeholder="Ex: Portaria, Vizinho, etc."
          />
        </form>
      </div>

      {/* Fixed Action Bar */}
      <div className="fixed bottom-0 left-0 w-full p-4 bg-white dark:bg-dark-surface border-t border-gray-100 dark:border-dark-border shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)] z-50 max-w-md mx-auto">
        {!isValid && !isSuccess && (
           <div className="flex items-center justify-center gap-2 mb-3 text-xs text-red-500 animate-pulse">
              <AlertTriangle className="w-3 h-3" />
              Preencha o Nome e tire a Foto para concluir
           </div>
        )}
        <Button 
          type="submit" 
          form="proof-form"
          disabled={!isValid || isSaving || isSuccess}
          isLoading={isSaving}
          className={`w-full h-14 text-lg font-bold shadow-xl transition-all duration-300 ${
            isSuccess 
              ? '!bg-green-500 !text-white !shadow-green-500/50 scale-100 ring-4 ring-green-500/30' 
              : isValid 
                ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 shadow-green-500/25 scale-100' 
                : '!bg-gray-200 !text-gray-400 dark:!bg-gray-800 dark:!text-gray-600 shadow-none scale-95'
          }`}
        >
          {isSuccess ? (
            <>
              <CheckCircle className="w-6 h-6 mr-2" />
              Salvo com Sucesso!
            </>
          ) : isSaving ? (
            "Salvando..."
          ) : isValid ? (
            <>
              <Save className="w-6 h-6 mr-2" />
              Salvar Comprovante
            </>
          ) : (
            "Preencha os dados..."
          )}
        </Button>
      </div>

      {/* Image Zoom Modal */}
      {isZoomOpen && photo && (
        <div className="fixed inset-0 z-[60] bg-black flex flex-col animate-in fade-in duration-200">
          
          {/* Top Bar */}
          <div className="flex justify-between items-center p-4 bg-gradient-to-b from-black/80 to-transparent z-10">
            <span className="text-white font-medium text-sm flex items-center">
              <Maximize2 className="w-4 h-4 mr-2 opacity-70" /> Visualização
            </span>
            <button 
              onClick={closeZoomModal}
              className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          {/* Main Image Area (Scrollable/Pannable) */}
          <div className="flex-1 overflow-auto flex items-center justify-center p-4">
             <div 
               style={{ 
                 transform: `scale(${zoomScale})`, 
                 transition: 'transform 0.2s ease-out',
                 transformOrigin: 'center center'
               }}
               className="relative"
             >
                <img 
                  src={photo} 
                  alt="Zoom Preview" 
                  className="max-w-full max-h-[80vh] object-contain shadow-2xl" 
                />
             </div>
          </div>

          {/* Bottom Zoom Controls */}
          <div className="p-6 pb-8 bg-gradient-to-t from-black/90 to-transparent flex justify-center gap-6 items-center z-10">
            <button 
              onClick={handleZoomOut}
              disabled={zoomScale <= 1}
              className="p-3 bg-white/10 rounded-full text-white hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              <ZoomOut className="w-6 h-6" />
            </button>
            
            <span className="text-white font-mono font-bold min-w-[3rem] text-center">
              {Math.round(zoomScale * 100)}%
            </span>
            
            <button 
              onClick={handleZoomIn}
              disabled={zoomScale >= 4}
              className="p-3 bg-white/10 rounded-full text-white hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all active:scale-95"
            >
              <ZoomIn className="w-6 h-6" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProofOfDelivery;
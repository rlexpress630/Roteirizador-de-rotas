import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useDelivery } from '../context/DeliveryContext';
import { DeliveryStatus, Delivery } from '../types';
import { Card, Badge, Input, Button } from '../components/UIComponents';
import { Search, Calendar, User, Download, Share2, FileText, Save, PenTool, CheckCircle, X, Hash } from 'lucide-react';

const History = () => {
  const { deliveries } = useDelivery();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const [successModalDelivery, setSuccessModalDelivery] = useState<Delivery | null>(null);

  const completed = deliveries
    .filter(d => d.status === DeliveryStatus.COMPLETED)
    .sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0));

  const filtered = completed.filter(d => 
    d.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.address.fullAddress.toLowerCase().includes(searchTerm.toLowerCase()) ||
    d.orderNumber?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Check for navigation state indicating a new delivery
  useEffect(() => {
    if (location.state?.newDeliveryId) {
      const newDelivery = deliveries.find(d => d.id === location.state.newDeliveryId);
      if (newDelivery) {
        setSuccessModalDelivery(newDelivery);
        // Clean state so modal doesn't reopen on refresh
        window.history.replaceState({}, document.title);
      }
    }
  }, [location, deliveries]);

  const formatDate = (ts?: number) => {
    if (!ts) return '-';
    return new Date(ts).toLocaleString('pt-BR', { 
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
    });
  };

  const handleShare = async (delivery: Delivery) => {
    if (!navigator.share) {
      alert("Seu navegador não suporta a funcionalidade de compartilhamento nativo.");
      return;
    }

    const dateStr = formatDate(delivery.completedAt);
    
    // Formatação do texto conforme solicitado
    const textData = `
📦 *COMPROVANTE DE ENTREGA*
--------------------------------
${delivery.orderNumber ? `🔢 *Pedido:* ${delivery.orderNumber}` : ''}
👤 *Cliente:* ${delivery.customerName}
📍 *Endereço:* ${delivery.address.fullAddress}
📅 *Data:* ${dateStr}
--------------------------------
📝 *Recebido por:* ${delivery.proof?.receiverName || 'Não informado'}
🆔 *Documento:* ${delivery.proof?.receiverDoc || 'N/A'}
✍️ *Assinado:* ${delivery.proof?.signatureUrl ? 'Sim' : 'Não'}
💬 *Observações:* ${delivery.proof?.notes || '-'}
`.trim();

    const shareData: any = { 
      title: `Entrega - ${delivery.customerName}`,
      text: textData,
    };

    const files: File[] = [];

    // Tenta processar a imagem do comprovante
    if (delivery.proof?.photoUrl) {
      try {
        const response = await fetch(delivery.proof.photoUrl);
        const blob = await response.blob();
        files.push(new File([blob], `comprovante_${delivery.id.substring(0, 4)}.jpg`, { type: 'image/jpeg' }));
      } catch (e) {
        console.warn("Erro ao processar foto para compartilhamento", e);
      }
    }
    
    if (files.length > 0 && navigator.canShare && navigator.canShare({ files })) {
        shareData.files = files;
    }

    try {
      await navigator.share(shareData);
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        console.error("Erro no compartilhamento:", error);
      }
    }
  };

  const handleDownloadProof = (delivery: Delivery) => {
    if (!delivery.proof?.photoUrl) return;
    
    const link = document.createElement('a');
    link.href = delivery.proof.photoUrl;
    const safeName = delivery.customerName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    link.download = `comprovante_${safeName}_${delivery.id.slice(0, 4)}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportCSV = () => {
    if (completed.length === 0) return alert("Não há entregas concluídas para exportar.");

    const headers = ["ID", "Pedido", "Cliente", "Endereço", "Data/Hora", "Recebedor", "Documento", "Observações", "Assinado"];
    const csvContent = [
      headers.join(","),
      ...completed.map(d => [
        d.id,
        `"${d.orderNumber || ''}"`,
        `"${d.customerName}"`,
        `"${d.address.fullAddress}"`,
        new Date(d.completedAt || 0).toLocaleString('pt-BR'),
        `"${d.proof?.receiverName || ''}"`,
        `"${d.proof?.receiverDoc || ''}"`,
        `"${d.proof?.notes || ''}"`,
        d.proof?.signatureUrl ? "Sim" : "Não"
      ].join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `relatorio_entregas_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-6 pb-24 relative">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold dark:text-white">Histórico</h1>
        <button 
          onClick={handleExportCSV}
          className="p-2 text-gray-500 hover:text-primary transition-colors"
          title="Exportar Relatório CSV"
        >
          <Download className="w-6 h-6" />
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
        <input 
          type="text"
          placeholder="Buscar por nome, pedido ou endereço..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-dark-surface border border-gray-200 dark:border-dark-border focus:ring-2 focus:ring-primary outline-none dark:text-white"
        />
      </div>

      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-10 text-gray-400">
            Nenhum registro encontrado.
          </div>
        ) : (
          filtered.map(delivery => (
            <Card key={delivery.id} className="group relative">
              <div className="flex justify-between items-start mb-3">
                <Badge status={delivery.status} />
                <span className="text-xs text-gray-400 flex items-center">
                  <Calendar className="w-3 h-3 mr-1" />
                  {formatDate(delivery.completedAt)}
                </span>
              </div>
              
              <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-bold text-gray-900 dark:text-white">{delivery.customerName}</h3>
                  {delivery.orderNumber && (
                      <span className="text-xs bg-gray-100 dark:bg-white/10 px-1.5 py-0.5 rounded text-gray-600 dark:text-gray-400 font-mono">
                          {delivery.orderNumber}
                      </span>
                  )}
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{delivery.address.fullAddress}</p>
              
              {delivery.proof && (
                <div className="mt-4 pt-3 border-t border-gray-100 dark:border-dark-border">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3 items-start flex-1">
                      {delivery.proof.photoUrl ? (
                        <img 
                          src={delivery.proof.photoUrl} 
                          alt="Proof" 
                          className="w-16 h-16 rounded-lg object-cover border border-gray-200 dark:border-gray-600 shrink-0" 
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                          <FileText className="w-8 h-8 text-gray-400" />
                        </div>
                      )}
                      
                      <div className="overflow-hidden space-y-2">
                        <div>
                          <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">Recebido por</p>
                          <div className="flex items-center text-sm font-medium dark:text-gray-200 truncate">
                            <User className="w-3 h-3 mr-1" />
                            {delivery.proof.receiverName}
                          </div>
                          {delivery.proof.receiverDoc && (
                            <span className="text-xs text-gray-400 block mt-0.5">Doc: {delivery.proof.receiverDoc}</span>
                          )}
                        </div>

                        {delivery.proof.signatureUrl && (
                          <div className="mt-2">
                             <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center">
                               <PenTool className="w-3 h-3 mr-1" /> Assinatura
                             </p>
                             <div className="bg-white p-1 rounded border border-gray-200 inline-block">
                               <img src={delivery.proof.signatureUrl} alt="Assinatura" className="h-8 max-w-[120px] object-contain" />
                             </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 ml-2">
                      {delivery.proof.photoUrl && (
                        <button 
                          onClick={() => handleDownloadProof(delivery)}
                          className="p-2 bg-gray-100 dark:bg-white/10 rounded-full text-gray-600 dark:text-gray-300 hover:bg-green-600 hover:text-white dark:hover:bg-green-600 transition-all active:scale-95"
                          title="Salvar Imagem"
                        >
                          <Save className="w-4 h-4" />
                        </button>
                      )}
                      <button 
                        onClick={() => handleShare(delivery)}
                        className="p-2 bg-gray-100 dark:bg-white/10 rounded-full text-gray-600 dark:text-gray-300 hover:bg-primary hover:text-white dark:hover:bg-primary transition-all active:scale-95"
                        title="Compartilhar"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  {delivery.proof.notes && (
                     <p className="text-xs text-gray-500 mt-3 italic bg-gray-50 dark:bg-black/20 p-2 rounded">
                       "{delivery.proof.notes}"
                     </p>
                  )}
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Success Modal Overlay */}
      {successModalDelivery && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-dark-surface w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-in zoom-in-95 duration-300 border border-gray-100 dark:border-dark-border text-center">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
               <CheckCircle className="w-10 h-10 text-green-600 dark:text-green-400" />
            </div>
            <h2 className="text-2xl font-bold dark:text-white mb-2">Entrega Registrada!</h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
              Os dados de {successModalDelivery.customerName} foram salvos com sucesso.
            </p>
            
            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => {
                   handleShare(successModalDelivery);
                   // We don't close immediately so user can retry sharing if needed, 
                   // or they can close manually. Or we can close after share triggers.
                }}
                className="w-full bg-green-600 hover:bg-green-700 shadow-green-500/30"
              >
                 <Share2 className="w-5 h-5 mr-2" />
                 Compartilhar Comprovante
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setSuccessModalDelivery(null)}
                className="w-full border-gray-200 dark:border-gray-700"
              >
                <X className="w-5 h-5 mr-2" />
                Fechar
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
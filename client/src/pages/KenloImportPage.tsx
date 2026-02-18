import { useState, useRef } from 'react';
import { Upload, Loader2, CheckCircle, AlertCircle, Download, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { trpc } from '@/lib/trpc';

/**
 * Página de Importação de Imóveis do Kenlo
 * - Upload do arquivo XLS
 * - Verificação de duplicatas
 * - Atualização inteligente
 */

interface ImportStats {
  total: number;
  created: number;
  updated: number;
  unchanged: number;
  errors: Array<{ row: number; error: string }>;
}

interface PhotoDownloadStatus {
  isDownloading: boolean;
  photosDownloaded: number;
  totalPhotos: number;
}

export default function KenloImportPage() {
  const [file, setFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [importStats, setImportStats] = useState<ImportStats | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const importMutation = trpc.kenlo.importXLS.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      // Validar extensão
      if (!selectedFile.name.endsWith('.xls') && !selectedFile.name.endsWith('.xlsx')) {
        alert('Por favor, selecione um arquivo XLS ou XLSX');
        return;
      }
      setFile(selectedFile);
      setImportStats(null);
    }
  };

  const handleImport = async () => {
    if (!file) {
      alert('Selecione um arquivo primeiro');
      return;
    }

    setIsImporting(true);
    try {
      // Ler arquivo como base64
      const reader = new FileReader();
      reader.onload = async (e) => {
        const base64 = (e.target?.result as string).split(',')[1];

        try {
          const result = await importMutation.mutateAsync({
            fileBase64: base64,
          });

          if (result.success) {
            setImportStats(result.result);
            setFile(null);
            if (fileInputRef.current) {
              fileInputRef.current.value = '';
            }
          } else {
            alert(`Erro: ${result.message}`);
          }
        } catch (error) {
          alert(`Erro ao importar: ${error instanceof Error ? error.message : 'Desconhecido'}`);
        } finally {
          setIsImporting(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      alert(`Erro ao processar arquivo: ${error instanceof Error ? error.message : 'Desconhecido'}`);
      setIsImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
        <div className="container py-4">
          <h1 className="text-2xl font-montserrat font-bold text-foreground">Importar Kenlo</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Importe imóveis do arquivo XLS da Kenlo com detecção automática de alterações
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-6 space-y-6">
        {/* Upload Section */}
        <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
          <h2 className="text-lg font-montserrat font-bold text-foreground">📤 Selecione o Arquivo XLS</h2>

          <div className="space-y-3">
            {/* File Input */}
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-primary/50 rounded-lg p-8 text-center cursor-pointer hover:border-primary/80 hover:bg-primary/5 transition-all duration-200"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xls,.xlsx"
                onChange={handleFileSelect}
                className="hidden"
              />
              <Upload size={32} className="mx-auto mb-3 text-primary" />
              <p className="text-sm font-roboto font-medium text-foreground mb-1">
                Clique para selecionar ou arraste o arquivo
              </p>
              <p className="text-xs text-muted-foreground font-roboto">
                Formatos aceitos: XLS, XLSX
              </p>
            </div>

            {/* Selected File Info */}
            {file && (
              <div className="rounded-lg bg-primary/10 border border-primary/30 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText size={20} className="text-primary" />
                  <div>
                    <p className="text-sm font-roboto font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(2)} KB
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    if (fileInputRef.current) {
                      fileInputRef.current.value = '';
                    }
                  }}
                  className="text-muted-foreground hover:text-foreground transition-colors"
                >
                  ✕
                </button>
              </div>
            )}

            {/* Import Button */}
            <Button
              onClick={handleImport}
              disabled={!file || isImporting}
              className="w-full bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold h-12 disabled:opacity-50"
            >
              {isImporting ? (
                <>
                  <Loader2 size={18} className="animate-spin mr-2" />
                  Importando...
                </>
              ) : (
                <>
                  <Upload size={18} className="mr-2" />
                  Importar Imóveis
                </>
              )}
            </Button>
          </div>

          {/* Info Box */}
          <div className="rounded-lg bg-blue-500/10 border border-blue-500/30 p-4 space-y-2">
            <p className="text-sm font-montserrat font-bold text-blue-500">ℹ️ Como funciona</p>
            <ul className="text-sm text-foreground/80 font-roboto space-y-1 list-disc list-inside">
              <li>O sistema verifica se o imóvel já existe pela referência Kenlo</li>
              <li>Se existir, compara a data de atualização</li>
              <li>Apenas imóveis com alterações são atualizados</li>
              <li>Novos imóveis são criados automaticamente</li>
              <li>Fotos são baixadas automaticamente do site Kenlo em background</li>
            </ul>
          </div>
        </div>

        {/* Results Section */}
        {importStats && (
          <div className="rounded-xl backdrop-blur-md bg-white/10 border border-white/20 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle size={24} className="text-green-500" />
              <h2 className="text-lg font-montserrat font-bold text-foreground">Importação Concluída</h2>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-muted/50 p-4">
                <p className="text-2xl font-montserrat font-bold text-foreground">
                  {importStats.total}
                </p>
                <p className="text-xs text-muted-foreground font-roboto mt-1">Total de Imóveis</p>
              </div>
              <div className="rounded-lg bg-green-500/10 border border-green-500/30 p-4">
                <p className="text-2xl font-montserrat font-bold text-green-500">
                  {importStats.created}
                </p>
                <p className="text-xs text-green-500/80 font-roboto mt-1">Novos Imóveis</p>
              </div>
              <div className="rounded-lg bg-blue-500/10 border border-blue-500/30 p-4">
                <p className="text-2xl font-montserrat font-bold text-blue-500">
                  {importStats.updated}
                </p>
                <p className="text-xs text-blue-500/80 font-roboto mt-1">Atualizados</p>
              </div>
              <div className="rounded-lg bg-gray-500/10 border border-gray-500/30 p-4">
                <p className="text-2xl font-montserrat font-bold text-gray-500">
                  {importStats.unchanged}
                </p>
                <p className="text-xs text-gray-500/80 font-roboto mt-1">Sem Alterações</p>
              </div>
            </div>

            {/* Photo Download Info */}
            <div className="rounded-lg bg-purple-500/10 border border-purple-500/30 p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Download size={18} className="text-purple-500" />
                <p className="text-sm font-montserrat font-bold text-purple-500">Download de Fotos</p>
              </div>
              <p className="text-sm text-foreground/80 font-roboto">
                As fotos estão sendo baixadas automaticamente do site Kenlo em background. Este processo pode levar alguns minutos dependendo da quantidade de fotos.
              </p>
            </div>

            {/* Errors */}
            {importStats.errors.length > 0 && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/30 p-4 space-y-2">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} className="text-red-500" />
                  <p className="text-sm font-montserrat font-bold text-red-500">
                    {importStats.errors.length} Erro{importStats.errors.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {importStats.errors.slice(0, 5).map((error, idx) => (
                    <p key={idx} className="text-xs text-red-500/80 font-roboto">
                      Linha {error.row}: {error.error}
                    </p>
                  ))}
                  {importStats.errors.length > 5 && (
                    <p className="text-xs text-red-500/60 font-roboto">
                      ... e mais {importStats.errors.length - 5} erro{importStats.errors.length - 5 !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  setImportStats(null);
                  setFile(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                variant="outline"
                className="flex-1 border-muted/50 hover:bg-muted/10 text-foreground font-roboto font-medium"
              >
                Importar Outro Arquivo
              </Button>
              <Button
                onClick={() => {
                  // Navegar para página de imóveis
                  window.location.href = '/imoveis';
                }}
                className="flex-1 bg-gradient-to-r from-primary to-emerald-600 hover:shadow-lg hover:shadow-primary/30 text-white font-montserrat font-bold"
              >
                Ver Imóveis Importados
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

import { useState } from 'react';
import { FileText, Plus, Search, Filter, Download, Trash2, Eye, Share2, FileCode, CheckCircle, Info } from 'lucide-react';
import { PremiumButton, PremiumButtonGrid } from '@/components/PremiumButton';
import { Input } from '@/components/ui/input';

interface Document {
    id: number;
    name: string;
    type: 'pdf' | 'image' | 'simulation' | 'template';
    category: 'pessoal' | 'financeiro' | 'contrato' | 'simulacao' | 'modelo';
    size: string;
    updatedAt: string;
}

export default function MyDocumentsPage() {
    const [searchTerm, setSearchTerm] = useState('');

    const documents: Document[] = [
        { id: 1, name: 'Modelo de Contrato de Compra e Venda.pdf', type: 'template', category: 'modelo', size: '156 KB', updatedAt: '17/02/2026' },
        { id: 2, name: 'Simulação - Cliente João Silva - MCMV.pdf', type: 'simulation', category: 'simulacao', size: '89 KB', updatedAt: '16/02/2026' },
        { id: 3, name: 'Checklist de Documentação Obrigatória.pdf', type: 'template', category: 'modelo', size: '42 KB', updatedAt: '15/02/2026' },
    ];

    return (
        <div className="min-h-screen bg-background pb-24">
            <div className="sticky top-0 z-40 backdrop-blur-md bg-card/80 border-b border-border">
                <div className="container py-6">
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                                <FileText className="text-sky-400" />
                                Meus Documentos
                            </h1>
                            <PremiumButton icon={Plus} variant="accent" size="sm">
                                Novo Arquivo
                            </PremiumButton>
                        </div>

                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <Input
                                    placeholder="Buscar documentos..."
                                    className="pl-10 bg-slate-900 border-slate-700 text-white"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <button className="p-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-400">
                                <Filter className="h-5 w-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="container py-6 space-y-6">
                {/* Categorias Rápidas */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { label: 'Contratos', count: 12, icon: FileCode, color: 'text-sky-400' },
                        { label: 'Modelos', count: 8, icon: FileText, color: 'text-amber-400' },
                        { label: 'Simulações', count: 24, icon: CheckCircle, color: 'text-emerald-400' },
                        { label: 'Pessoais', count: 4, icon: Info, color: 'text-purple-400' },
                    ].map((cat, i) => (
                        <div key={i} className="p-4 rounded-xl bg-slate-800/50 border border-slate-700 hover:border-sky-500/50 transition-colors cursor-pointer group">
                            <cat.icon className={`h-6 w-6 mb-2 ${cat.color}`} />
                            <h3 className="text-white font-medium">{cat.label}</h3>
                            <p className="text-sm text-slate-400">{cat.count} arquivos</p>
                        </div>
                    ))}
                </div>

                {/* Lista de Documentos */}
                <div className="space-y-3">
                    <h2 className="text-lg font-bold text-white px-1">Arquivos Recentes</h2>
                    {documents.map((doc) => (
                        <div
                            key={doc.id}
                            className="group p-4 rounded-xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/50 hover:border-sky-500/30 transition-all shadow-lg"
                        >
                            <div className="flex items-center gap-4">
                                <div className="h-12 w-12 rounded-lg bg-sky-500/10 flex items-center justify-center border border-sky-500/20">
                                    <FileText className="h-6 w-6 text-sky-400" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="text-white font-medium truncate">{doc.name}</h3>
                                    <p className="text-xs text-slate-400 flex items-center gap-2">
                                        <span>{doc.size}</span>
                                        <span>•</span>
                                        <span>Atualizado em {doc.updatedAt}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button className="p-2 text-slate-400 hover:text-white transition-colors">
                                        <Eye size={18} />
                                    </button>
                                    <button className="p-2 text-slate-400 hover:text-white transition-colors">
                                        <Download size={18} />
                                    </button>
                                    <button className="p-2 text-slate-400 hover:text-rose-400 transition-colors">
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

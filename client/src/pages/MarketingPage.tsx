import { useState } from 'react';
import { Video, Share2, Sparkles, Copy, CheckCircle, Play, Film, MessageCircle, Instagram, Facebook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function MarketingPage() {
    const [activeTab, setActiveTab] = useState<'video' | 'social'>('social');

    // Queries
    const dailyPosts = trpc.socialMediaAutomation.getDailySuggestions.useQuery();
    const properties = trpc.property.list.useQuery();

    // Mutations
    const generateVideo = trpc.video.generatePropertyVideo.useMutation();

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copiado!", {
            description: "Conteúdo copiado para a área de transferência.",
        });
    };

    const handleGenerateVideo = async (propertyId: number) => {
        try {
            const result = await generateVideo.mutateAsync({
                propertyId,
                templateId: "luxo",
                aspectRatio: "9:16",
                quality: "1080p"
            });
            toast.info("Vídeo Solicitado!", {
                description: `Renderização iniciada (ID: ${result.id}). Você receberá uma notificação quando pronto.`,
            });
        } catch (error) {
            toast.error("Erro", {
                description: "Não foi possível iniciar a geração do vídeo.",
            });
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 pb-24 text-slate-100">
            {/* Header */}
            <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
                <div className="container py-4 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-montserrat font-bold flex items-center gap-2">
                            <Sparkles className="text-accent" size={24} />
                            Marketing Hub
                        </h1>
                        <p className="text-xs text-slate-400">Venda mais com automação de conteúdo</p>
                    </div>
                </div>
            </div>

            <div className="container py-6 space-y-6">
                {/* Tabs */}
                <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
                    <button
                        onClick={() => setActiveTab('social')}
                        className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'social' ? 'bg-accent text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                        Postagens Diárias
                    </button>
                    <button
                        onClick={() => setActiveTab('video')}
                        className={`flex-1 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'video' ? 'bg-accent text-white shadow-lg' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                        Vídeos Curtos
                    </button>
                </div>

                {activeTab === 'social' && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Share2 size={20} className="text-emerald-400" />
                            Sugestões de Hoje
                        </h2>

                        {dailyPosts.isLoading ? (
                            <div className="flex justify-center p-12"><Sparkles className="animate-spin text-accent" /></div>
                        ) : dailyPosts.data?.posts.map((post, idx) => (
                            <Card key={idx} className="bg-slate-800/50 border-slate-700 p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {post.platform === 'instagram' && <Instagram size={18} className="text-pink-500" />}
                                        {post.platform === 'facebook' && <Facebook size={18} className="text-blue-500" />}
                                        {post.platform === 'whatsapp' && <MessageCircle size={18} className="text-emerald-500" />}
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">{post.platform}</span>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={() => copyToClipboard(`${post.content}\n\n${post.hashtags.join(' ')}`)}>
                                        <Copy size={14} className="mr-1" /> Copiar
                                    </Button>
                                </div>
                                <h3 className="font-bold text-white">{post.title}</h3>
                                <p className="text-sm text-slate-300 whitespace-pre-wrap">{post.content}</p>
                                <div className="text-xs text-accent/80 font-medium">
                                    {post.hashtags.join(' ')}
                                </div>
                            </Card>
                        ))}
                    </div>
                )}

                {activeTab === 'video' && (
                    <div className="space-y-4">
                        <h2 className="text-lg font-bold flex items-center gap-2">
                            <Film size={20} className="text-purple-400" />
                            Gerar Tour Virtual
                        </h2>

                        <p className="text-sm text-slate-400">Transforme as fotos do seu imóvel em um vídeo profissional (9:16) para Reels e TikTok.</p>

                        <div className="grid grid-cols-1 gap-4">
                            {properties.data?.map((prop) => (
                                <Card key={prop.id} className="bg-slate-800/50 border-slate-700 p-4 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-16 h-16 bg-slate-700 rounded overflow-hidden">
                                            {prop.images && <img src={JSON.parse(prop.images)[0]} className="w-full h-full object-cover" alt="" />}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm line-clamp-1">{prop.title}</h3>
                                            <p className="text-xs text-slate-400">{prop.city}</p>
                                        </div>
                                    </div>
                                    <Button
                                        size="sm"
                                        className="bg-purple-600 hover:bg-purple-700"
                                        onClick={() => handleGenerateVideo(prop.id)}
                                        disabled={generateVideo.isLoading}
                                    >
                                        <Play size={14} className="mr-1" />
                                        Gerar MP4
                                    </Button>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* Pro Tip */}
                <div className="p-4 rounded-xl bg-accent/10 border border-accent/20">
                    <p className="text-xs text-accent-foreground flex items-start gap-2">
                        <Sparkles size={16} className="shrink-0 mt-0.5" />
                        <span><strong>Dica:</strong> Publique seus vídeos nos **Reels** e **TikTok** pela manhã para maior alcance. Use as postagens de WhatsApp no seu **Status** diariamente.</span>
                    </p>
                </div>
            </div>
        </div>
    );
}

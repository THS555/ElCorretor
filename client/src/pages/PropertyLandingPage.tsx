import { MapPin, Bed, Bath, Ruler, Phone, Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PhotoGallery } from '@/components/PhotoGallery';
import { trpc } from '@/lib/trpc';
import { useRoute } from 'wouter';

/**
 * Design: Public Landing Page
 * - Foco em conversão (WhatsApp sempre visível)
 * - Design Premium Dark Mode
 * - Sem barras de navegação do app
 */
export default function PropertyLandingPage() {
    const [, params] = useRoute('/imovel/venda/:id');
    const id = params?.id ? parseInt(params.id) : null;

    const { data, isLoading, error } = trpc.property.getPublic.useQuery(
        { id: id! },
        { enabled: !!id }
    );

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center">
                <h1 className="text-2xl font-montserrat font-bold text-foreground mb-4">Imóvel não encontrado</h1>
                <p className="text-muted-foreground mb-6">Este imóvel pode ter sido removido ou o link está incorreto.</p>
                <Button onClick={() => window.location.href = '/'}>Voltar para o Início</Button>
            </div>
        );
    }

    const { property, realtor } = data;

    const handleWhatsApp = () => {
        const message = encodeURIComponent(`Olá! Vi o imóvel "${property.title}" no seu site e gostaria de mais informações.`);
        const phone = realtor.phone?.replace(/\D/g, '') || '5551999991234'; // Fallback ou usar do corretor
        window.open(`https://wa.me/${phone}?text=${message}`);
    };

    return (
        <div className="min-h-screen bg-background pb-32">
            {/* Photo Gallery */}
            <div className="relative">
                <PhotoGallery images={property.images as string[]} title={property.title} />
                <div className="absolute top-4 left-4 z-10">
                    <div className="bg-primary/90 text-white px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                        Oportunidade
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="container py-6 space-y-8 max-w-2xl mx-auto">
                {/* Price and Title */}
                <div className="space-y-3">
                    <div className="flex justify-between items-baseline">
                        <h1 className="text-3xl font-montserrat font-bold text-foreground leading-tight">{property.title}</h1>
                    </div>
                    <p className="text-accent font-montserrat font-bold text-3xl">
                        {property.price ? `R$ ${(property.price / 1000).toFixed(0)}k` : 'Consulte o valor'}
                    </p>
                    <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin size={18} className="text-primary" />
                        <span className="text-sm">{property.city}{property.neighborhood ? ` - ${property.neighborhood}` : ''}</span>
                    </div>
                </div>

                {/* Key Features Grid */}
                <div className="grid grid-cols-3 gap-4">
                    <div className="rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 p-4 text-center space-y-1">
                        <Bed className="mx-auto text-primary" size={24} />
                        <p className="font-montserrat font-bold text-foreground text-xl">{property.bedrooms || '-'}</p>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Dormitórios</p>
                    </div>
                    <div className="rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 p-4 text-center space-y-1">
                        <Bath className="mx-auto text-primary" size={24} />
                        <p className="font-montserrat font-bold text-foreground text-xl">{property.bathrooms || '-'}</p>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Banheiros</p>
                    </div>
                    <div className="rounded-2xl backdrop-blur-md bg-white/5 border border-white/10 p-4 text-center space-y-1">
                        <Ruler className="mx-auto text-primary" size={24} />
                        <p className="font-montserrat font-bold text-foreground text-xl">{property.area || '-'}m²</p>
                        <p className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Área Útil</p>
                    </div>
                </div>

                {/* Description */}
                <div className="space-y-4">
                    <h3 className="text-lg font-montserrat font-bold text-foreground border-l-4 border-primary pl-3">Sobre o Imóvel</h3>
                    <p className="text-base text-muted-foreground leading-relaxed font-roboto whitespace-pre-wrap">
                        {property.description || 'Nenhuma descrição disponível para este imóvel.'}
                    </p>
                </div>

                {/* Realtor Card */}
                <div className="rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 p-6 space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center text-primary border border-primary/30">
                            <span className="text-2xl font-bold">{realtor.name?.[0]}</span>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest mb-1">Seu Corretor</p>
                            <h4 className="text-xl font-montserrat font-bold text-foreground">{realtor.name}</h4>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        <Button
                            variant="outline"
                            className="justify-start gap-3 border-white/10 hover:bg-white/5 text-muted-foreground h-12"
                            asChild
                        >
                            <a href={`mailto:${realtor.email}`}>
                                <Mail size={18} className="text-primary" />
                                {realtor.email}
                            </a>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Persistent CTA Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-background via-background/95 to-transparent z-50">
                <div className="max-w-md mx-auto">
                    <Button
                        onClick={handleWhatsApp}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 shadow-xl shadow-emerald-900/20 text-white font-montserrat font-bold h-16 rounded-2xl gap-3 text-lg transition-all active:scale-95"
                    >
                        <MessageCircle size={24} fill="currentColor" />
                        Falar pelo WhatsApp
                    </Button>
                </div>
            </div>
        </div>
    );
}

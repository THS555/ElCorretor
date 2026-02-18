import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Calculator, Home, Users, DollarSign, Calendar, Percent, PiggyBank, UserPlus, Building, FileText, ChevronLeft, ChevronRight, Info, AlertCircle, CheckCircle } from 'lucide-react';
import { useLocation } from 'wouter';

// Regras MCMV 2024/2025 - Caixa Econômica Federal
const MCMV_RULES = {
  faixas: [
    {
      id: 1,
      nome: 'Faixa 1',
      rendaMin: 0,
      rendaMax: 2640,
      taxaJuros: 4.0,
      subsidioMax: 55000,
      valorMaxImovel: 190000,
      prazoMax: 420,
      descricao: 'Famílias com renda até R$ 2.640'
    },
    {
      id: 2,
      nome: 'Faixa 2',
      rendaMin: 2640.01,
      rendaMax: 4400,
      taxaJuros: 4.75,
      subsidioMax: 47500,
      valorMaxImovel: 264000,
      prazoMax: 420,
      descricao: 'Famílias com renda de R$ 2.640,01 a R$ 4.400'
    },
    {
      id: 3,
      nome: 'Faixa 3',
      rendaMin: 4400.01,
      rendaMax: 8000,
      taxaJuros: 7.66,
      subsidioMax: 29000,
      valorMaxImovel: 350000,
      prazoMax: 420,
      descricao: 'Famílias com renda de R$ 4.400,01 a R$ 8.000'
    },
    {
      id: 4,
      nome: 'Faixa 4',
      rendaMin: 8000.01,
      rendaMax: 12000,
      taxaJuros: 8.16,
      subsidioMax: 0,
      valorMaxImovel: 500000,
      prazoMax: 420,
      descricao: 'Famílias com renda de R$ 8.000,01 a R$ 12.000'
    }
  ],
  percentualFinanciamento: 80,
  prazoMinimo: 120,
  prazoMaximo: 420,
  idadeMaxima: 80,
  taxaAdministracao: 25,
};

type Participante = {
  id: number;
  nome: string;
  cpf: string;
  dataNascimento: string;
  rendaMensal: number;
  tipo: 'titular' | 'conjuge' | 'dependente';
};

type ModalidadeFinanciamento = 'imovel_novo' | 'imovel_usado' | 'terreno_construcao' | 'apenas_terreno';

export default function MCMVSimulatorPage() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState(1);

  const [valorImovel, setValorImovel] = useState<number>(200000);
  const [modalidade, setModalidade] = useState<ModalidadeFinanciamento>('imovel_novo');
  const [cidade, setCidade] = useState('Nova Santa Rita');
  const [uf, setUf] = useState('RS');

  const [valorEntrada, setValorEntrada] = useState<number>(40000);
  const [valorFGTS, setValorFGTS] = useState<number>(0);
  const [prazoMeses, setPrazoMeses] = useState<number>(360);
  const [usarFGTS, setUsarFGTS] = useState(false);

  const [participantes, setParticipantes] = useState<Participante[]>([
    { id: 1, nome: '', cpf: '', dataNascimento: '', rendaMensal: 0, tipo: 'titular' }
  ]);

  const [resultado, setResultado] = useState<{
    faixa: typeof MCMV_RULES.faixas[0] | null;
    valorFinanciado: number;
    subsidio: number;
    parcelaMensal: number;
    taxaJurosAnual: number;
    taxaJurosMensal: number;
    custoTotal: number;
    rendaMinimaNecessaria: number;
    aprovado: boolean;
    motivos: string[];
  } | null>(null);

  const rendaTotal = useMemo(() => {
    return participantes.reduce((total, p) => total + (p.rendaMensal || 0), 0);
  }, [participantes]);

  const faixaAtual = useMemo(() => {
    return MCMV_RULES.faixas.find(f => rendaTotal >= f.rendaMin && rendaTotal <= f.rendaMax) || null;
  }, [rendaTotal]);

  const idadeMaisVelho = useMemo(() => {
    let maiorIdade = 0;
    participantes.forEach(p => {
      if (p.dataNascimento) {
        const nascimento = new Date(p.dataNascimento);
        const hoje = new Date();
        const idade = hoje.getFullYear() - nascimento.getFullYear();
        if (idade > maiorIdade) maiorIdade = idade;
      }
    });
    return maiorIdade;
  }, [participantes]);

  const prazoMaximoIdade = useMemo(() => {
    if (idadeMaisVelho === 0) return MCMV_RULES.prazoMaximo;
    const anosRestantes = MCMV_RULES.idadeMaxima - idadeMaisVelho;
    return Math.min(anosRestantes * 12, MCMV_RULES.prazoMaximo);
  }, [idadeMaisVelho]);

  const adicionarParticipante = (tipo: 'conjuge' | 'dependente') => {
    setParticipantes([...participantes, {
      id: Date.now(), nome: '', cpf: '', dataNascimento: '', rendaMensal: 0, tipo
    }]);
  };

  const removerParticipante = (id: number) => {
    if (participantes.length > 1) {
      setParticipantes(participantes.filter(p => p.id !== id));
    }
  };

  const atualizarParticipante = (id: number, campo: keyof Participante, valor: string | number) => {
    setParticipantes(participantes.map(p => p.id === id ? { ...p, [campo]: valor } : p));
  };

  const calcularFinanciamento = () => {
    const motivos: string[] = [];
    let aprovado = true;

    if (rendaTotal <= 0) { motivos.push('Informe a renda dos participantes'); aprovado = false; }
    if (!faixaAtual) { motivos.push('Renda fora das faixas do MCMV (máximo R$ 12.000)'); aprovado = false; }
    if (faixaAtual && valorImovel > faixaAtual.valorMaxImovel) {
      motivos.push(`Valor do imóvel excede o limite da ${faixaAtual.nome} (máx: R$ ${faixaAtual.valorMaxImovel.toLocaleString('pt-BR')})`);
      aprovado = false;
    }
    if (prazoMeses > prazoMaximoIdade) {
      motivos.push(`Prazo excede o limite por idade (máx: ${prazoMaximoIdade} meses)`);
      aprovado = false;
    }

    const valorFinanciavel = valorImovel * (MCMV_RULES.percentualFinanciamento / 100);
    const entradaTotal = valorEntrada + (usarFGTS ? valorFGTS : 0);

    let subsidio = 0;
    if (faixaAtual && faixaAtual.subsidioMax > 0) {
      const percentualSubsidio = 1 - ((rendaTotal - faixaAtual.rendaMin) / (faixaAtual.rendaMax - faixaAtual.rendaMin));
      subsidio = Math.min(faixaAtual.subsidioMax * percentualSubsidio, valorImovel * 0.3);
    }

    const valorFinanciado = Math.min(valorImovel - entradaTotal - subsidio, valorFinanciavel);
    const entradaMinima = valorImovel * 0.2;
    if (entradaTotal + subsidio < entradaMinima) {
      motivos.push(`Entrada insuficiente (mínimo 20%: R$ ${entradaMinima.toLocaleString('pt-BR')})`);
      aprovado = false;
    }

    const taxaJurosAnual = faixaAtual?.taxaJuros || 8.16;
    const taxaJurosMensal = taxaJurosAnual / 12 / 100;

    let parcelaMensal = 0;
    if (valorFinanciado > 0 && prazoMeses > 0) {
      // Cálculo da parcela com validação
      const numerador = taxaJurosMensal * Math.pow(1 + taxaJurosMensal, prazoMeses);
      const denominador = Math.pow(1 + taxaJurosMensal, prazoMeses) - 1;

      if (denominador > 0) {
        parcelaMensal = valorFinanciado * (numerador / denominador);
        parcelaMensal += MCMV_RULES.taxaAdministracao;
      }

      // Garantir que parcela nunca seja negativa
      if (parcelaMensal < 0) {
        parcelaMensal = Math.abs(parcelaMensal);
        motivos.push('Cálculo de parcela ajustado automaticamente');
      }
    }

    const comprometimentoRenda = (parcelaMensal / rendaTotal) * 100;
    if (comprometimentoRenda > 30) {
      motivos.push(`Parcela compromete ${comprometimentoRenda.toFixed(1)}% da renda (máximo 30%)`);
      aprovado = false;
    }

    const custoTotal = parcelaMensal * prazoMeses;
    const rendaMinimaNecessaria = parcelaMensal / 0.3;

    setResultado({
      faixa: faixaAtual, valorFinanciado, subsidio, parcelaMensal, taxaJurosAnual,
      taxaJurosMensal: taxaJurosMensal * 100, custoTotal, rendaMinimaNecessaria, aprovado, motivos
    });
    setStep(4);
  };

  const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      <div className="sticky top-0 z-40 backdrop-blur-md bg-slate-900/80 border-b border-slate-700">
        <div className="container py-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => navigate('/')}>
              <ChevronLeft className="h-5 w-5 text-white" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-white flex items-center gap-2">
                <Calculator className="h-5 w-5 text-emerald-400" />
                Simulador MCMV
              </h1>
              <p className="text-xs text-slate-400">Minha Casa Minha Vida - Caixa</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container py-4">
        <div className="flex items-center justify-between mb-6">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= s ? 'bg-emerald-500 text-white' : 'bg-slate-700 text-slate-400'
                }`}>{s}</div>
              {s < 4 && <div className={`w-16 sm:w-24 h-1 mx-1 transition-all ${step > s ? 'bg-emerald-500' : 'bg-slate-700'}`} />}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-slate-400 px-1">
          <span>Imóvel</span><span>Participantes</span><span>Financeiro</span><span>Resultado</span>
        </div>
      </div>

      <div className="container space-y-6">
        {step === 1 && (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Home className="h-5 w-5 text-emerald-400" />Dados do Imóvel
              </CardTitle>
              <CardDescription className="text-slate-400">Informe as características do imóvel desejado</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-slate-300">Modalidade de Financiamento</Label>
                <Select value={modalidade} onValueChange={(v) => setModalidade(v as ModalidadeFinanciamento)}>
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    <SelectItem value="imovel_novo" className="text-white">Aquisição de Imóvel Novo</SelectItem>
                    <SelectItem value="imovel_usado" className="text-white">Aquisição de Imóvel Usado</SelectItem>
                    <SelectItem value="terreno_construcao" className="text-white">Aquisição de Terreno + Construção</SelectItem>
                    <SelectItem value="apenas_terreno" className="text-white">Apenas Aquisição de Terreno</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-slate-300">Valor do Imóvel</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">R$</span>
                  <Input type="number" value={valorImovel} onChange={(e) => setValorImovel(Number(e.target.value))}
                    className="bg-slate-700 border-slate-600 text-white pl-10" placeholder="200.000" />
                </div>
                <p className="text-xs text-slate-500">Limite MCMV: até R$ 500.000 (varia por faixa de renda)</p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="space-y-2">
                  <Label className="text-slate-300">UF</Label>
                  <Select value={uf} onValueChange={setUf}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600 max-h-60">
                      {['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'].map(estado => (
                        <SelectItem key={estado} value={estado} className="text-white">{estado}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 space-y-2">
                  <Label className="text-slate-300">Cidade</Label>
                  <Input value={cidade} onChange={(e) => setCidade(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white" placeholder="Nova Santa Rita" />
                </div>
              </div>

              <Button onClick={() => setStep(2)} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white">
                Próxima Etapa<ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Users className="h-5 w-5 text-emerald-400" />Participantes do Financiamento
              </CardTitle>
              <CardDescription className="text-slate-400">Informe os dados de todos os participantes (renda será somada)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {participantes.map((participante) => (
                <div key={participante.id} className="p-4 rounded-lg bg-slate-700/50 border border-slate-600 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-emerald-400">
                      {participante.tipo === 'titular' ? '👤 Titular' : participante.tipo === 'conjuge' ? '💑 Cônjuge' : '👶 Dependente'}
                    </span>
                    {participante.tipo !== 'titular' && (
                      <Button variant="ghost" size="sm" onClick={() => removerParticipante(participante.id)} className="text-red-400 hover:text-red-300">Remover</Button>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="col-span-2 space-y-2">
                      <Label className="text-slate-300">Nome Completo</Label>
                      <Input value={participante.nome} onChange={(e) => atualizarParticipante(participante.id, 'nome', e.target.value)}
                        className="bg-slate-600 border-slate-500 text-white" placeholder="Nome completo" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-300">CPF</Label>
                      <Input value={participante.cpf} onChange={(e) => atualizarParticipante(participante.id, 'cpf', e.target.value)}
                        className="bg-slate-600 border-slate-500 text-white" placeholder="000.000.000-00" />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-slate-300">Data de Nascimento</Label>
                      <Input type="date" value={participante.dataNascimento} onChange={(e) => atualizarParticipante(participante.id, 'dataNascimento', e.target.value)}
                        className="bg-slate-600 border-slate-500 text-white" />
                    </div>
                    <div className="col-span-2 space-y-2">
                      <Label className="text-slate-300">Renda Mensal Bruta</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">R$</span>
                        <Input type="number" value={participante.rendaMensal || ''} onChange={(e) => atualizarParticipante(participante.id, 'rendaMensal', Number(e.target.value))}
                          className="bg-slate-600 border-slate-500 text-white pl-10" placeholder="0,00" />
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => adicionarParticipante('conjuge')} className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700">
                  <UserPlus className="h-4 w-4 mr-2" />Adicionar Cônjuge
                </Button>
                <Button variant="outline" onClick={() => adicionarParticipante('dependente')} className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-700">
                  <UserPlus className="h-4 w-4 mr-2" />Adicionar Dependente
                </Button>
              </div>

              <div className="p-4 rounded-lg bg-emerald-900/30 border border-emerald-700">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">Renda Familiar Total:</span>
                  <span className="text-xl font-bold text-emerald-400">{formatCurrency(rendaTotal)}</span>
                </div>
                {faixaAtual && <p className="text-sm text-emerald-300 mt-2">✓ Enquadrado na {faixaAtual.nome} - Taxa: {faixaAtual.taxaJuros}% a.a.</p>}
                {!faixaAtual && rendaTotal > 0 && <p className="text-sm text-red-400 mt-2">✗ Renda fora das faixas do MCMV</p>}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)} className="flex-1 border-slate-600 text-slate-300">
                  <ChevronLeft className="h-4 w-4 mr-2" />Voltar
                </Button>
                <Button onClick={() => setStep(3)} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white" disabled={rendaTotal <= 0}>
                  Próxima Etapa<ChevronRight className="h-4 w-4 ml-2" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <DollarSign className="h-5 w-5 text-emerald-400" />Dados Financeiros
              </CardTitle>
              <CardDescription className="text-slate-400">Configure entrada, FGTS e prazo do financiamento</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label className="text-slate-300">Valor de Entrada</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">R$</span>
                  <Input type="number" value={valorEntrada} onChange={(e) => setValorEntrada(Number(e.target.value))}
                    className="bg-slate-700 border-slate-600 text-white pl-10" />
                </div>
                <p className="text-xs text-slate-500">Mínimo recomendado: {formatCurrency(valorImovel * 0.2)} (20% do imóvel)</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-slate-300">Utilizar FGTS</Label>
                  <Switch checked={usarFGTS} onCheckedChange={setUsarFGTS} />
                </div>
                {usarFGTS && (
                  <div className="space-y-2">
                    <Label className="text-slate-300">Valor do FGTS Disponível</Label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">R$</span>
                      <Input type="number" value={valorFGTS} onChange={(e) => setValorFGTS(Number(e.target.value))}
                        className="bg-slate-700 border-slate-600 text-white pl-10" />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-slate-300">Prazo do Financiamento</Label>
                  <span className="text-emerald-400 font-bold">{prazoMeses} meses ({Math.floor(prazoMeses / 12)} anos)</span>
                </div>
                <Slider value={[prazoMeses]} onValueChange={([v]) => setPrazoMeses(v)}
                  min={MCMV_RULES.prazoMinimo} max={Math.min(MCMV_RULES.prazoMaximo, prazoMaximoIdade)} step={12} className="py-4" />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>10 anos (120 meses)</span><span>35 anos (420 meses)</span>
                </div>
                {prazoMaximoIdade < MCMV_RULES.prazoMaximo && (
                  <p className="text-xs text-amber-400">⚠️ Prazo limitado a {prazoMaximoIdade} meses devido à idade do participante mais velho</p>
                )}
              </div>

              <div className="p-4 rounded-lg bg-slate-700/50 border border-slate-600 space-y-3">
                <h4 className="font-medium text-white">Resumo da Operação</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-slate-400">Valor do Imóvel:</span><span className="text-white text-right">{formatCurrency(valorImovel)}</span>
                  <span className="text-slate-400">Entrada:</span><span className="text-white text-right">{formatCurrency(valorEntrada)}</span>
                  {usarFGTS && (<><span className="text-slate-400">FGTS:</span><span className="text-white text-right">{formatCurrency(valorFGTS)}</span></>)}
                  <span className="text-slate-400">Subsídio Estimado:</span><span className="text-emerald-400 text-right">{formatCurrency(faixaAtual?.subsidioMax || 0)}</span>
                  <span className="text-slate-400">Taxa de Juros:</span><span className="text-white text-right">{faixaAtual?.taxaJuros || 8.16}% a.a.</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)} className="flex-1 border-slate-600 text-slate-300">
                  <ChevronLeft className="h-4 w-4 mr-2" />Voltar
                </Button>
                <Button onClick={calcularFinanciamento} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
                  <Calculator className="h-4 w-4 mr-2" />Calcular
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 4 && resultado && (
          <div className="space-y-6">
            <Card className={`border-2 ${resultado.aprovado ? 'bg-emerald-900/30 border-emerald-500' : 'bg-red-900/30 border-red-500'}`}>
              <CardContent className="py-6">
                <div className="flex items-center justify-center gap-3">
                  {resultado.aprovado ? (
                    <><CheckCircle className="h-8 w-8 text-emerald-400" /><span className="text-xl font-bold text-emerald-400">Financiamento Aprovado!</span></>
                  ) : (
                    <><AlertCircle className="h-8 w-8 text-red-400" /><span className="text-xl font-bold text-red-400">Financiamento Não Aprovado</span></>
                  )}
                </div>
                {!resultado.aprovado && resultado.motivos.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {resultado.motivos.map((motivo, i) => (<p key={i} className="text-sm text-red-300 text-center">• {motivo}</p>))}
                  </div>
                )}
              </CardContent>
            </Card>

            {resultado.faixa && (
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Building className="h-5 w-5 text-emerald-400" />{resultado.faixa.nome} - MCMV
                  </CardTitle>
                  <CardDescription className="text-slate-400">{resultado.faixa.descricao}</CardDescription>
                </CardHeader>
              </Card>
            )}

            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-emerald-400" />Valores do Financiamento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-slate-700/50 text-center">
                    <p className="text-xs text-slate-400 mb-1">Valor Financiado</p>
                    <p className="text-xl font-bold text-white">{formatCurrency(resultado.valorFinanciado)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-emerald-900/30 text-center">
                    <p className="text-xs text-emerald-400 mb-1">Subsídio</p>
                    <p className="text-xl font-bold text-emerald-400">{formatCurrency(resultado.subsidio)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-amber-900/30 text-center">
                    <p className="text-xs text-amber-400 mb-1">Parcela Mensal</p>
                    <p className="text-xl font-bold text-amber-400">{formatCurrency(resultado.parcelaMensal)}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-slate-700/50 text-center">
                    <p className="text-xs text-slate-400 mb-1">Custo Total</p>
                    <p className="text-xl font-bold text-white">{formatCurrency(resultado.custoTotal)}</p>
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-slate-700/50 space-y-2">
                  <div className="flex justify-between text-sm"><span className="text-slate-400">Taxa de Juros Anual:</span><span className="text-white">{resultado.taxaJurosAnual}% a.a.</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-400">Taxa de Juros Mensal:</span><span className="text-white">{resultado.taxaJurosMensal.toFixed(4)}% a.m.</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-400">Prazo:</span><span className="text-white">{prazoMeses} meses ({Math.floor(prazoMeses / 12)} anos)</span></div>
                  <div className="flex justify-between text-sm"><span className="text-slate-400">Renda Minima Necessaria:</span><span className="text-white">{formatCurrency(resultado.rendaMinimaNecessaria)}</span></div>
                  <div className="border-t border-slate-600 pt-3 mt-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-slate-400">Comprometimento de Renda</span>
                      <span className="text-lg font-bold text-white">{((resultado.parcelaMensal / rendaTotal) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-600 rounded-full h-2 overflow-hidden">
                      <div className={`h-full transition-all ${(resultado.parcelaMensal / rendaTotal) * 100 <= 30 ? 'bg-emerald-500' : 'bg-red-500'}`} style={{ width: `${Math.min((resultado.parcelaMensal / rendaTotal) * 100, 100)}%` }} />
                    </div>
                    <p className="text-xs text-slate-400 mt-1">Maximo permitido: 30% da renda familiar</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)} className="flex-1 border-slate-600 text-slate-300">Nova Simulação</Button>
              <Button onClick={() => { }} className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white">
                <FileText className="h-4 w-4 mr-2" />Gerar PDF
              </Button>
            </div>
          </div>
        )}

        {step === 1 && (
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Info className="h-5 w-5 text-blue-400" />Faixas do Programa MCMV
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-600">
                      <th className="text-left py-2 text-slate-400">Faixa</th>
                      <th className="text-left py-2 text-slate-400">Renda Familiar</th>
                      <th className="text-left py-2 text-slate-400">Taxa</th>
                      <th className="text-left py-2 text-slate-400">Subsídio</th>
                    </tr>
                  </thead>
                  <tbody>
                    {MCMV_RULES.faixas.map((faixa) => (
                      <tr key={faixa.id} className="border-b border-slate-700">
                        <td className="py-3 text-emerald-400 font-medium">{faixa.nome}</td>
                        <td className="py-3 text-white">{formatCurrency(faixa.rendaMin)} - {formatCurrency(faixa.rendaMax)}</td>
                        <td className="py-3 text-white">{faixa.taxaJuros}% a.a.</td>
                        <td className="py-3 text-emerald-400">{faixa.subsidioMax > 0 ? `Até ${formatCurrency(faixa.subsidioMax)}` : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500 mt-4">* Prazo máximo: 420 meses (35 anos) | Financiamento: até 80% do valor do imóvel</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

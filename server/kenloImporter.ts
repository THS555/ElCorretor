import * as XLSX from 'xlsx';
import { getDb } from './db';
import { properties } from '../drizzle/schema';
import { eq } from 'drizzle-orm';
import { scrapeKenloPhotos } from './kenloPhotoScraper';

export interface KenloProperty {
  status: string;
  referencia: string;
  tipo: string;
  finalidade: string;
  endereco: string;
  compl: string;
  bairro: string;
  edf_cond: string;
  cidade: string;
  venda: number;
  locacao: number;
  venda_m2: number;
  locacao_m2: number;
  cond: number;
  iptu: number;
  dormitorios: number;
  suites: number;
  vagas: number;
  data_cadastro: string;
  data_atualizacao: string;
  area_total: number;
  area: number;
  fotos: number;
  captador: string;
  promotor: string;
  indicador: string;
  permuta: string;
}

export interface ImportResult {
  total: number;
  created: number;
  updated: number;
  unchanged: number;
  errors: Array<{ row: number; error: string }>;
}

/**
 * Processa arquivo XLS e retorna dados estruturados
 */
export function parseKenloXLS(buffer: Buffer): KenloProperty[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const worksheet = workbook.Sheets[workbook.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

  return data.map((row: any) => ({
    status: row['Status'] || '',
    referencia: row['Referência'] || '',
    tipo: row['Tipo'] || '',
    finalidade: row['Finalidade'] || '',
    endereco: row['Endereço'] || '',
    compl: row['Compl.'] || '',
    bairro: row['Bairro'] || '',
    edf_cond: row['Edf. / Cond.'] || '',
    cidade: row['Cidade'] || '',
    venda: parseFloat(row['R$ Venda']) || 0,
    locacao: parseFloat(row['R$ Locação']) || 0,
    venda_m2: parseFloat(row['R$ Venda M²']) || 0,
    locacao_m2: parseFloat(row['R$ Locação M²']) || 0,
    cond: parseFloat(row['R$ Cond.']) || 0,
    iptu: parseFloat(row['R$ Iptu']) || 0,
    dormitorios: parseInt(row['Dormitórios']) || 0,
    suites: parseInt(row['Suítes']) || 0,
    vagas: parseInt(row['Vagas']) || 0,
    data_cadastro: row['Data de cadastro'] || '',
    data_atualizacao: row['Data de atualização'] || '',
    area_total: parseFloat(row['Área total']) || 0,
    area: parseFloat(row['Área']) || 0,
    fotos: parseInt(row['Fotos']) || 0,
    captador: row['Captador(es)'] || '',
    promotor: row['Promotor(es)'] || '',
    indicador: row['Indicador(es)'] || '',
    permuta: row['Permuta por'] || '',
  }));
}

/**
 * Converte data do formato DD/MM/YYYY para Date
 */
function parseDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const [day, month, year] = dateStr.split('/').map(Number);
  if (!day || !month || !year) return null;
  return new Date(year, month - 1, day);
}

/**
 * Verifica se um imóvel foi alterado comparando com banco de dados
 */
async function hasPropertyChanged(
  kenloRef: string,
  kenloLastUpdate: Date
): Promise<boolean> {
  const db = await getDb();
  if (!db) return true;
  
  const existing = await db
    .select()
    .from(properties)
    .where(eq(properties.kenloReference, kenloRef))
    .limit(1);

  if (existing.length === 0) return true; // Novo imóvel

  const existingProp = existing[0];
  if (!existingProp.kenloLastUpdate) return true;

  // Comparar datas
  return new Date(kenloLastUpdate).getTime() > new Date(existingProp.kenloLastUpdate).getTime();
}

/**
 * Importa imóveis do Kenlo XLS para o banco de dados
 */
export async function importKenloProperties(
  buffer: Buffer,
  userId: number
): Promise<ImportResult> {
  const db = await getDb();
  if (!db) {
    throw new Error('Banco de dados não disponível');
  }

  const result: ImportResult = {
    total: 0,
    created: 0,
    updated: 0,
    unchanged: 0,
    errors: [],
  };

  try {
    const kenloProperties = parseKenloXLS(buffer);
    result.total = kenloProperties.length;

    for (let i = 0; i < kenloProperties.length; i++) {
      try {
        const kp = kenloProperties[i];
        const kenloLastUpdate = parseDate(kp.data_atualizacao);

        if (!kp.referencia || !kp.endereco) {
          result.errors.push({
            row: i + 2,
            error: 'Referência ou endereço ausente',
          });
          continue;
        }

        // Verificar se imóvel foi alterado
        const changed = await hasPropertyChanged(kp.referencia, kenloLastUpdate || new Date());

        if (!changed) {
          result.unchanged++;
          continue;
        }

        // Preparar dados para inserção/atualização
        const propertyData = {
          userId,
          kenloReference: kp.referencia,
          kenloLastUpdate: kenloLastUpdate || new Date(),
          title: `${kp.tipo} - ${kp.endereco}`,
          type: normalizeTipo(kp.tipo),
          status: kp.status.toLowerCase() === 'ativo' ? 'ativo' : 'inativo',
          address: kp.endereco,
          city: kp.cidade,
          neighborhood: kp.bairro,
          price: kp.venda > 0 ? Math.round(kp.venda) : null,
          bedrooms: kp.dormitorios > 0 ? kp.dormitorios : null,
          bathrooms: kp.suites > 0 ? kp.suites : null,
          area: kp.area > 0 ? Math.round(kp.area) : null,
          landArea: kp.area_total > 0 ? Math.round(kp.area_total) : null,
          description: `${kp.compl || ''}\nCaptador: ${kp.captador}`.trim(),
          source: 'kenlo',
          sourceUrl: '',
        };

        // Verificar se já existe
        const existing = await db
          .select()
          .from(properties)
          .where(eq(properties.kenloReference, kp.referencia))
          .limit(1);

        if (existing.length > 0) {
          // Atualizar
          await db
            .update(properties)
            .set(propertyData)
            .where(eq(properties.kenloReference, kp.referencia));
          result.updated++;
        } else {
          // Criar
          await db.insert(properties).values(propertyData as any);
          result.created++;
        }

        // Fazer scraping de fotos em background (não bloqueia a importação)
        if (kp.fotos > 0) {
          scrapeKenloPhotos(kp.referencia, propertyData.title)
            .then((photoResult) => {
              if (photoResult.success && photoResult.photoUrls.length > 0) {
                console.log(`[Kenlo Import] ${photoResult.photoUrls.length} fotos baixadas para ${kp.referencia}`);
              }
            })
            .catch((error) => {
              console.warn(`[Kenlo Import] Erro ao fazer scraping de fotos para ${kp.referencia}:`, error);
            });
        }
      } catch (error) {
        result.errors.push({
          row: i + 2,
          error: error instanceof Error ? error.message : 'Erro desconhecido',
        });
      }
    }
  } catch (error) {
    throw new Error(`Erro ao processar arquivo XLS: ${error instanceof Error ? error.message : 'Desconhecido'}`);
  }

  return result;
}

/**
 * Normaliza tipo de imóvel para o padrão do ElCorretor
 */
export function normalizeTipo(tipo: string): string {
  const tipoLower = tipo.toLowerCase();
  if (tipoLower.includes('casa')) return 'casa';
  if (tipoLower.includes('terreno')) return 'terreno';
  if (tipoLower.includes('apartamento') || tipoLower.includes('apto')) return 'apartamento';
  if (tipoLower.includes('sobrado')) return 'casa';
  if (tipoLower.includes('area')) return 'area';
  if (tipoLower.includes('sitio')) return 'sitio';
  if (tipoLower.includes('chacara')) return 'chacara';
  return 'outro';
}

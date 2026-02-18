/**
 * Módulo de Deduplicação de Leads
 * Detecta e consolida leads duplicados entre múltiplas fontes
 */

export interface Lead {
  id?: string;
  name: string;
  email?: string;
  phone?: string;
  source: string;
  url?: string;
  title?: string;
  createdAt?: Date;
  [key: string]: any;
}

export interface DedupResult {
  original: Lead;
  duplicates: Lead[];
  mergedLead: Lead;
}

/**
 * Calcula similaridade entre dois strings usando Levenshtein distance
 */
function calculateSimilarity(str1: string, str2: string): number {
  const s1 = str1.toLowerCase().trim();
  const s2 = str2.toLowerCase().trim();

  if (s1 === s2) return 1;
  if (s1.length === 0 || s2.length === 0) return 0;

  const matrix: number[][] = [];

  for (let i = 0; i <= s2.length; i++) {
    matrix[i] = [i];
  }

  for (let j = 0; j <= s1.length; j++) {
    matrix[0][j] = j;
  }

  for (let i = 1; i <= s2.length; i++) {
    for (let j = 1; j <= s1.length; j++) {
      const cost = s2.charAt(i - 1) === s1.charAt(j - 1) ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i][j - 1] + 1,
        matrix[i - 1][j] + 1,
        matrix[i - 1][j - 1] + cost
      );
    }
  }

  const distance = matrix[s2.length][s1.length];
  const maxLength = Math.max(s1.length, s2.length);
  return 1 - distance / maxLength;
}

/**
 * Normaliza telefone removendo caracteres especiais
 */
function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '');
}

/**
 * Verifica se dois leads são duplicados
 */
function areDuplicates(lead1: Lead, lead2: Lead, threshold: number = 0.8): boolean {
  // Verificar email exato
  if (lead1.email && lead2.email && lead1.email.toLowerCase() === lead2.email.toLowerCase()) {
    return true;
  }

  // Verificar telefone exato
  if (lead1.phone && lead2.phone) {
    const phone1 = normalizePhone(lead1.phone);
    const phone2 = normalizePhone(lead2.phone);
    if (phone1 && phone2 && phone1 === phone2) {
      return true;
    }
  }

  // Verificar similaridade de nome
  if (lead1.name && lead2.name) {
    const similarity = calculateSimilarity(lead1.name, lead2.name);
    if (similarity >= threshold) {
      return true;
    }
  }

  return false;
}

/**
 * Mescla dois leads, priorizando dados mais completos
 */
function mergeLeads(lead1: Lead, lead2: Lead): Lead {
  const merged: Lead = { ...lead1 };

  // Mesclar campos, priorizando valores não vazios
  Object.keys(lead2).forEach((key) => {
    if (!merged[key] || merged[key] === '') {
      merged[key] = lead2[key];
    }
  });

  // Manter histórico de fontes
  merged.sources = [lead1.source, lead2.source];

  return merged;
}

/**
 * Deduplica um array de leads
 */
export function deduplicateLeads(leads: Lead[], threshold: number = 0.8): DedupResult[] {
  const results: DedupResult[] = [];
  const processed = new Set<number>();

  for (let i = 0; i < leads.length; i++) {
    if (processed.has(i)) continue;

    const original = leads[i];
    const duplicates: Lead[] = [];

    for (let j = i + 1; j < leads.length; j++) {
      if (processed.has(j)) continue;

      if (areDuplicates(original, leads[j], threshold)) {
        duplicates.push(leads[j]);
        processed.add(j);
      }
    }

    if (duplicates.length > 0) {
      processed.add(i);
      let mergedLead = original;

      for (const dup of duplicates) {
        mergedLead = mergeLeads(mergedLead, dup);
      }

      results.push({
        original,
        duplicates,
        mergedLead,
      });
    }
  }

  return results;
}

/**
 * Consolida leads de múltiplas fontes
 */
export function consolidateLeads(leadsBySource: Record<string, Lead[]>): Lead[] {
  // Combinar todos os leads
  const allLeads: Lead[] = [];
  Object.entries(leadsBySource).forEach(([source, leads]) => {
    allLeads.push(
      ...leads.map((lead) => ({
        ...lead,
        source,
      }))
    );
  });

  // Deduplica
  const dedupResults = deduplicateLeads(allLeads);

  // Construir lista final
  const consolidated: Lead[] = [];
  const processedIndices = new Set<number>();

  // Adicionar leads mesclados
  dedupResults.forEach((result) => {
    consolidated.push(result.mergedLead);
    allLeads.forEach((lead, idx) => {
      if (lead === result.original || result.duplicates.includes(lead)) {
        processedIndices.add(idx);
      }
    });
  });

  // Adicionar leads únicos
  allLeads.forEach((lead, idx) => {
    if (!processedIndices.has(idx)) {
      consolidated.push(lead);
    }
  });

  return consolidated;
}

/**
 * Gera relatório de deduplicação
 */
export function generateDeduplicationReport(results: DedupResult[]): {
  totalDuplicates: number;
  totalMerged: number;
  duplicatesBySource: Record<string, number>;
} {
  const report = {
    totalDuplicates: 0,
    totalMerged: 0,
    duplicatesBySource: {} as Record<string, number>,
  };

  results.forEach((result) => {
    report.totalDuplicates += result.duplicates.length;
    report.totalMerged += 1;

    result.duplicates.forEach((dup) => {
      if (!report.duplicatesBySource[dup.source]) {
        report.duplicatesBySource[dup.source] = 0;
      }
      report.duplicatesBySource[dup.source]++;
    });
  });

  return report;
}

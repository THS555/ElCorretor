import puppeteer, { Browser } from 'puppeteer';
import https from 'https';
import http from 'http';
import { storagePut } from './storage';
import { URL } from 'url';

export interface PhotoDownloadResult {
  success: boolean;
  photoUrls: string[];
  error?: string;
}

let browser: Browser | null = null;

/**
 * Inicializa o navegador Puppeteer
 */
async function initBrowser(): Promise<Browser> {
  if (browser) return browser;

  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
      ],
    });
    return browser;
  } catch (error) {
    console.error('[Kenlo Photo Scraper] Erro ao inicializar browser:', error);
    throw new Error('Falha ao inicializar navegador para scraping');
  }
}

/**
 * Faz scraping das fotos de um imóvel no site Kenlo
 * Procura pela referência Kenlo no site
 */
export async function scrapeKenloPhotos(
  kenloReference: string,
  propertyTitle: string
): Promise<PhotoDownloadResult> {
  const result: PhotoDownloadResult = {
    success: false,
    photoUrls: [],
  };

  let page = null;

  try {
    const browser = await initBrowser();
    page = await browser.newPage();

    // Configurar timeout
    page.setDefaultNavigationTimeout(30000);
    page.setDefaultTimeout(30000);

    // Tentar encontrar o imóvel no site Kenlo
    // Nota: Isso é um exemplo genérico. A URL real depende da estrutura do site Kenlo
    const searchUrl = `https://www.kenlo.com.br/search?q=${encodeURIComponent(kenloReference)}`;

    console.log(`[Kenlo Photo Scraper] Buscando fotos para: ${kenloReference}`);

    try {
      await page.goto(searchUrl, { waitUntil: 'networkidle2' });
    } catch (error) {
      console.warn(`[Kenlo Photo Scraper] Erro ao navegar para ${searchUrl}:`, error);
      // Continuar mesmo se a navegação falhar
    }

    // Extrair URLs de imagens
    const imageUrls = await page.evaluate(() => {
      const images: string[] = [];

      // Procurar por imagens em diferentes seletores comuns
      const selectors = [
        'img[src*="kenlo"]',
        'img[alt*="propriedade"]',
        'img[alt*="imóvel"]',
        'img[alt*="imovel"]',
        '.property-image img',
        '.property-photo img',
        '[data-image] img',
        'picture img',
      ];

      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        elements.forEach((el) => {
          const src = el.getAttribute('src') || el.getAttribute('data-src');
          if (src && !images.includes(src)) {
            images.push(src);
          }
        });
      }

      // Remover duplicatas e filtrar URLs válidas
      const uniqueImages = Array.from(new Set(images));
      return uniqueImages.filter((url) => url && url.startsWith('http'));
    });

    console.log(`[Kenlo Photo Scraper] Encontradas ${imageUrls.length} imagens`);

    // Se não encontrou imagens, tentar busca alternativa
    if (imageUrls.length === 0) {
      const alternativeUrls = await tryAlternativeSearch(page, kenloReference);
      imageUrls.push(...alternativeUrls);
    }

    // Download das imagens para S3
    const downloadedUrls: string[] = [];

    for (let i = 0; i < Math.min(imageUrls.length, 20); i++) {
      try {
        const photoUrl = imageUrls[i];
        const s3Url = await downloadPhotoToS3(photoUrl, kenloReference, i);

        if (s3Url) {
          downloadedUrls.push(s3Url);
        }
      } catch (error) {
        console.warn(`[Kenlo Photo Scraper] Erro ao fazer download da foto ${i}:`, error);
        // Continuar com as próximas fotos
      }
    }

    result.success = downloadedUrls.length > 0;
    result.photoUrls = downloadedUrls;

    if (downloadedUrls.length === 0) {
      result.error = 'Nenhuma foto foi encontrada ou baixada com sucesso';
    }
  } catch (error) {
    result.error = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('[Kenlo Photo Scraper] Erro:', result.error);
  } finally {
    if (page) {
      try {
        await page.close();
      } catch (error) {
        console.warn('[Kenlo Photo Scraper] Erro ao fechar página:', error);
      }
    }
  }

  return result;
}

/**
 * Tenta busca alternativa por imagens
 */
async function tryAlternativeSearch(page: any, kenloReference: string): Promise<string[]> {
  try {
    // Tentar buscar pela referência em um campo de busca
    const searchInput = await page.$('input[type="search"], input[placeholder*="buscar"]');

    if (searchInput) {
      await searchInput.type(kenloReference);
      await page.keyboard.press('Enter');
      await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});

      const images = await page.evaluate(() => {
        const imgs: string[] = [];
        document.querySelectorAll('img').forEach((img) => {
          const src = img.src || img.getAttribute('data-src');
          if (src && src.includes('http')) {
            imgs.push(src);
          }
        });
        return Array.from(new Set(imgs));
      });

      return images;
    }
  } catch (error) {
    console.warn('[Kenlo Photo Scraper] Erro na busca alternativa:', error);
  }

  return [];
}

/**
 * Faz download de uma foto e a salva no S3
 */
async function downloadPhotoToS3(
  photoUrl: string,
  kenloReference: string,
  index: number
): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const url = new URL(photoUrl);
      const protocol = url.protocol === 'https:' ? https : http;

      const request = protocol.get(photoUrl, { timeout: 10000 }, (response) => {
        const chunks: Buffer[] = [];

        response.on('data', (chunk) => {
          chunks.push(chunk);
        });

        response.on('end', async () => {
          try {
            const buffer = Buffer.concat(chunks);

            // Validar tamanho (máximo 10MB)
            if (buffer.length > 10 * 1024 * 1024) {
              console.warn(`[Kenlo Photo Scraper] Foto muito grande: ${buffer.length} bytes`);
              resolve(null);
              return;
            }

            // Determinar tipo MIME
            const contentType = response.headers['content-type'] || 'image/jpeg';

            // Gerar nome único para a foto
            const timestamp = Date.now();
            const fileKey = `kenlo-photos/${kenloReference}/${timestamp}-${index}.jpg`;

            // Upload para S3
            const result = await storagePut(fileKey, buffer, contentType);
            console.log(`[Kenlo Photo Scraper] Foto salva em S3: ${result.url}`);

            resolve(result.url);
          } catch (error) {
            console.error('[Kenlo Photo Scraper] Erro ao fazer upload para S3:', error);
            resolve(null);
          }
        });
      });

      request.on('error', (error) => {
        console.warn('[Kenlo Photo Scraper] Erro ao fazer download:', error);
        resolve(null);
      });

      request.on('timeout', () => {
        request.destroy();
        console.warn('[Kenlo Photo Scraper] Timeout ao fazer download');
        resolve(null);
      });
    } catch (error) {
      console.error('[Kenlo Photo Scraper] Erro:', error);
      resolve(null);
    }
  });
}

/**
 * Fecha o navegador
 */
export async function closeBrowser(): Promise<void> {
  if (browser) {
    try {
      await browser.close();
      browser = null;
    } catch (error) {
      console.error('[Kenlo Photo Scraper] Erro ao fechar browser:', error);
    }
  }
}

/**
 * Limpa recursos (chamado ao desligar o servidor)
 */
process.on('exit', async () => {
  await closeBrowser();
});

process.on('SIGINT', async () => {
  await closeBrowser();
  process.exit(0);
});

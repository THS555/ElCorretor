import https from 'https';
import http from 'http';
import { storagePut } from './storage';
import { URL } from 'url';
import axios from 'axios';
import * as cheerio from 'cheerio';

export interface PhotoDownloadResult {
  success: boolean;
  photoUrls: string[];
  error?: string;
}

/**
 * Faz scraping das fotos de um imóvel no site Gaúcha Imobiliária
 * Procura pela referência ou endereço no site
 */
export async function scrapeGauchaPhotos(
  reference: string,
  propertyTitle: string,
  address?: string
): Promise<PhotoDownloadResult> {
  const result: PhotoDownloadResult = {
    success: false,
    photoUrls: [],
  };

  try {
    // Tentar buscar no site Gaúcha
    // URL de busca: https://www.gaucha.com.br/search?q=<referencia>
    const searchQuery = encodeURIComponent(reference || propertyTitle);
    const searchUrl = `https://www.gaucha.com.br/search?q=${searchQuery}`;

    console.log(`[Gaúcha Photo Scraper] Buscando fotos para: ${reference}`);

    // Fazer requisição HTTP para obter HTML
    const imageUrls = await fetchGauchaPhotos(searchUrl, reference);

    console.log(`[Gaúcha Photo Scraper] Encontradas ${imageUrls.length} imagens`);

    // Download das imagens para S3
    const downloadedUrls: string[] = [];

    for (let i = 0; i < Math.min(imageUrls.length, 20); i++) {
      try {
        const photoUrl = imageUrls[i];
        const s3Url = await downloadPhotoToS3(photoUrl, reference, i);

        if (s3Url) {
          downloadedUrls.push(s3Url);
        }
      } catch (error) {
        console.warn(`[Gaúcha Photo Scraper] Erro ao fazer download da foto ${i}:`, error);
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
    console.error('[Gaúcha Photo Scraper] Erro:', result.error);
  }

  return result;
}

/**
 * Faz requisição HTTP para buscar fotos no site Gaúcha
 */
async function fetchGauchaPhotos(url: string, reference: string): Promise<string[]> {
  try {
    const response = await axios.get(url, {
      timeout: 15000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      }
    });

    const $ = cheerio.load(response.data);
    const images: string[] = [];

    // Tentar seletores comuns de galeria
    $('.gallery img, .property-images img, .slideshow img, [data-fancybox] img').each((_, el) => {
      const src = $(el).attr('src') || $(el).attr('data-src');
      if (src) images.push(src);
    });

    // Fallback: todas as imagens grandes
    if (images.length === 0) {
      $('img').each((_, el) => {
        const src = $(el).attr('src') || $(el).attr('data-src');
        if (src && !src.includes('logo') && !src.includes('icon')) {
          images.push(src);
        }
      });
    }

    return images.map(img => {
      if (img.startsWith('//')) return `https:${img}`;
      if (img.startsWith('/')) return new URL(img, url).href;
      return img;
    });
  } catch (error) {
    console.error('[Gaúcha Photo Scraper] Axios error:', error);
    return [];
  }
}

/**
 * Extrai URLs de imagens do HTML
 */
function extractImageUrls(html: string): string[] {
  const imageUrls: string[] = [];

  // Padrões de regex para encontrar URLs de imagens
  const patterns = [
    // img src="..."
    /<img[^>]+src=["']([^"']+)["']/gi,
    // data-src="..."
    /data-src=["']([^"']+)["']/gi,
    // background-image: url(...)
    /background-image:\s*url\(["']?([^"')]+)["']?\)/gi,
    // picture source srcset
    /srcset=["']([^"']+)["']/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(html)) !== null) {
      const url = match[1];

      // Filtrar URLs válidas
      if (url && (url.startsWith('http') || url.startsWith('//'))) {
        // Normalizar URL
        const normalizedUrl = url.startsWith('//') ? `https:${url}` : url;

        // Filtrar imagens de baixa qualidade e duplicatas
        if (
          !normalizedUrl.includes('logo') &&
          !normalizedUrl.includes('icon') &&
          !normalizedUrl.includes('placeholder') &&
          !imageUrls.includes(normalizedUrl)
        ) {
          imageUrls.push(normalizedUrl);
        }
      }
    }
  }

  return imageUrls;
}

/**
 * Faz download de uma foto e salva no S3
 */
async function downloadPhotoToS3(
  photoUrl: string,
  reference: string,
  index: number
): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const urlObj = new URL(photoUrl);
      const protocol = urlObj.protocol === 'https:' ? https : http;

      const options = {
        hostname: urlObj.hostname,
        path: urlObj.pathname + urlObj.search,
        method: 'GET',
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      };

      const req = protocol.request(options, async (res) => {
        const chunks: Buffer[] = [];

        res.on('data', (chunk) => {
          chunks.push(chunk);
        });

        res.on('end', async () => {
          try {
            const buffer = Buffer.concat(chunks);

            // Determinar tipo de conteúdo
            const contentType = res.headers['content-type'] || 'image/jpeg';

            // Gerar nome do arquivo
            const timestamp = Date.now();
            const fileName = `gaucha-photos/${reference}-${timestamp}-${index}.jpg`;

            // Upload para S3
            const { url } = await storagePut(fileName, buffer, contentType);

            console.log(`[Gaúcha Photo Scraper] Foto ${index} salva em S3: ${url}`);
            resolve(url);
          } catch (error) {
            console.warn(`[Gaúcha Photo Scraper] Erro ao salvar foto no S3:`, error);
            resolve(null);
          }
        });
      });

      req.on('error', (error) => {
        console.warn(`[Gaúcha Photo Scraper] Erro ao fazer download:`, error);
        resolve(null);
      });

      req.setTimeout(10000, () => {
        req.destroy();
        resolve(null);
      });

      req.end();
    } catch (error) {
      console.warn(`[Gaúcha Photo Scraper] Erro inesperado:`, error);
      resolve(null);
    }
  });
}

/**
 * Busca fotos por endereço no site Gaúcha
 */
export async function scrapeGauchaPhotosByAddress(
  address: string,
  city: string
): Promise<PhotoDownloadResult> {
  const result: PhotoDownloadResult = {
    success: false,
    photoUrls: [],
  };

  try {
    // Tentar buscar por endereço
    const searchQuery = encodeURIComponent(`${address} ${city}`);
    const searchUrl = `https://www.gaucha.com.br/search?q=${searchQuery}`;

    console.log(`[Gaúcha Photo Scraper] Buscando fotos por endereço: ${address}, ${city}`);

    const imageUrls = await fetchGauchaPhotos(searchUrl, address);

    console.log(`[Gaúcha Photo Scraper] Encontradas ${imageUrls.length} imagens por endereço`);

    // Download das imagens para S3
    const downloadedUrls: string[] = [];

    for (let i = 0; i < Math.min(imageUrls.length, 20); i++) {
      try {
        const photoUrl = imageUrls[i];
        const s3Url = await downloadPhotoToS3(photoUrl, address, i);

        if (s3Url) {
          downloadedUrls.push(s3Url);
        }
      } catch (error) {
        console.warn(`[Gaúcha Photo Scraper] Erro ao fazer download da foto ${i}:`, error);
      }
    }

    result.success = downloadedUrls.length > 0;
    result.photoUrls = downloadedUrls;

    if (downloadedUrls.length === 0) {
      result.error = 'Nenhuma foto foi encontrada ou baixada com sucesso';
    }
  } catch (error) {
    result.error = error instanceof Error ? error.message : 'Erro desconhecido';
    console.error('[Gaúcha Photo Scraper] Erro:', result.error);
  }

  return result;
}

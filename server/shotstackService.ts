import axios from 'axios';

/**
 * Shotstack Video Rendering Service
 * Integração com API Shotstack para renderização de vídeos em nuvem
 */

const SHOTSTACK_API_URL = process.env.SHOTSTACK_API_URL || 'https://api.shotstack.io/stage';
const SHOTSTACK_API_KEY = process.env.SHOTSTACK_API_KEY || '';

interface VideoClip {
  asset: {
    type: 'image' | 'video' | 'title' | 'audio';
    src?: string;
    text?: string;
    style?: string;
    color?: string;
    size?: string;
    background?: string;
    position?: string;
  };
  start: number;
  length: number;
  fit?: 'cover' | 'contain' | 'crop' | 'none';
  scale?: number;
  position?: string;
  offset?: { x: number; y: number };
  transition?: {
    in?: string;
    out?: string;
  };
  effect?: string;
  filter?: string;
  opacity?: number;
}

interface VideoTrack {
  clips: VideoClip[];
}

interface VideoTimeline {
  soundtrack?: {
    src: string;
    effect?: string;
    volume?: number;
  };
  background?: string;
  tracks: VideoTrack[];
}

interface VideoOutput {
  format: 'mp4' | 'gif' | 'jpg' | 'png' | 'bmp' | 'webm';
  resolution: 'sd' | 'hd' | '1080' | '4k';
  aspectRatio?: '16:9' | '9:16' | '1:1' | '4:5' | '4:3';
  fps?: number;
  scaleTo?: 'preview' | 'mobile' | 'sd' | 'hd' | '1080' | '4k';
  quality?: 'low' | 'medium' | 'high';
  repeat?: boolean;
  mute?: boolean;
  range?: { start: number; length: number };
  poster?: { capture: number };
  thumbnail?: { capture: number; scale: number };
  destinations?: Array<{ provider: string; options: Record<string, string> }>;
}

interface RenderRequest {
  timeline: VideoTimeline;
  output: VideoOutput;
  merge?: Array<{ find: string; replace: string }>;
  callback?: string;
  disk?: 'local' | 'mount';
}

interface RenderResponse {
  success: boolean;
  message: string;
  response: {
    id: string;
    owner: string;
    plan: string;
    status: string;
    created: string;
    updated: string;
  };
}

interface RenderStatusResponse {
  success: boolean;
  message: string;
  response: {
    id: string;
    owner: string;
    status: 'queued' | 'fetching' | 'rendering' | 'saving' | 'done' | 'failed';
    url?: string;
    poster?: string;
    thumbnail?: string;
    created: string;
    updated: string;
  };
}

// Video Templates
export const VIDEO_TEMPLATES = {
  luxo: {
    id: 'luxo',
    name: 'Luxo Premium',
    background: '#1a1a2e',
    primaryColor: '#D4AF37',
    fontFamily: 'Playfair Display',
    transitionIn: 'fade',
    transitionOut: 'fade',
    effect: 'zoomIn',
    musicUrl: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/cinematic.mp3',
  },
  minimalista: {
    id: 'minimalista',
    name: 'Minimalista Clean',
    background: '#0a0a0a',
    primaryColor: '#ffffff',
    fontFamily: 'Open Sans',
    transitionIn: 'slideLeft',
    transitionOut: 'slideRight',
    effect: 'none',
    musicUrl: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/ambient.mp3',
  },
  corporativo: {
    id: 'corporativo',
    name: 'Corporativo Profissional',
    background: '#1e293b',
    primaryColor: '#2563eb',
    fontFamily: 'Roboto',
    transitionIn: 'slideUp',
    transitionOut: 'slideDown',
    effect: 'none',
    musicUrl: 'https://shotstack-assets.s3.amazonaws.com/music/freepd/corporate.mp3',
  },
};

export interface PropertyForVideo {
  id: string;
  title: string;
  price: number;
  address: string;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  images: string[];
  features?: string[];
}

export interface VideoGenerationOptions {
  templateId: keyof typeof VIDEO_TEMPLATES;
  properties: PropertyForVideo[];
  title: string;
  subtitle: string;
  duration: number;
  showPrice: boolean;
  showAddress: boolean;
  showFeatures: boolean;
  musicVolume: number;
  quality: '720p' | '1080p' | '4k';
  aspectRatio: '16:9' | '9:16' | '1:1';
  watermark: boolean;
}

/**
 * Generate video timeline from properties
 */
export function generateTimeline(options: VideoGenerationOptions): VideoTimeline {
  const template = VIDEO_TEMPLATES[options.templateId];
  const tracks: VideoTrack[] = [];
  const clipDuration = options.duration / (options.properties.length + 2); // +2 for intro and outro

  // Track 1: Background/Images
  const imageClips: VideoClip[] = [];
  
  // Intro slide
  imageClips.push({
    asset: {
      type: 'title',
      text: options.title,
      style: 'future',
      color: template.primaryColor,
      size: 'large',
      background: template.background,
      position: 'center',
    },
    start: 0,
    length: clipDuration,
    transition: {
      in: template.transitionIn,
      out: template.transitionOut,
    },
  });

  // Property slides
  options.properties.forEach((property, index) => {
    const startTime = clipDuration * (index + 1);
    
    // Main image
    if (property.images.length > 0) {
      imageClips.push({
        asset: {
          type: 'image',
          src: property.images[0],
        },
        start: startTime,
        length: clipDuration,
        fit: 'cover',
        transition: {
          in: template.transitionIn,
          out: template.transitionOut,
        },
        effect: template.effect,
      });
    }
  });

  // Outro slide
  imageClips.push({
    asset: {
      type: 'title',
      text: options.subtitle,
      style: 'future',
      color: template.primaryColor,
      size: 'medium',
      background: template.background,
      position: 'center',
    },
    start: clipDuration * (options.properties.length + 1),
    length: clipDuration,
    transition: {
      in: template.transitionIn,
    },
  });

  tracks.push({ clips: imageClips });

  // Track 2: Text overlays
  if (options.showPrice || options.showAddress) {
    const textClips: VideoClip[] = [];
    
    options.properties.forEach((property, index) => {
      const startTime = clipDuration * (index + 1);
      
      // Price overlay
      if (options.showPrice) {
        textClips.push({
          asset: {
            type: 'title',
            text: `R$ ${property.price.toLocaleString('pt-BR')}`,
            style: 'minimal',
            color: '#ffffff',
            size: 'small',
            position: 'bottomRight',
          },
          start: startTime + 0.5,
          length: clipDuration - 1,
          opacity: 0.9,
        });
      }
      
      // Address overlay
      if (options.showAddress) {
        textClips.push({
          asset: {
            type: 'title',
            text: property.address,
            style: 'minimal',
            color: '#ffffff',
            size: 'x-small',
            position: 'bottomLeft',
          },
          start: startTime + 0.5,
          length: clipDuration - 1,
          opacity: 0.8,
        });
      }
    });
    
    tracks.push({ clips: textClips });
  }

  // Track 3: Watermark
  if (options.watermark) {
    tracks.push({
      clips: [{
        asset: {
          type: 'title',
          text: 'ElCorretor',
          style: 'minimal',
          color: '#ffffff',
          size: 'x-small',
          position: 'topRight',
        },
        start: 0,
        length: options.duration,
        opacity: 0.5,
      }],
    });
  }

  return {
    soundtrack: {
      src: template.musicUrl,
      effect: 'fadeInFadeOut',
      volume: options.musicVolume / 100,
    },
    background: template.background,
    tracks,
  };
}

/**
 * Submit video for rendering
 */
export async function renderVideo(options: VideoGenerationOptions): Promise<{ id: string; status: string }> {
  const timeline = generateTimeline(options);
  
  const qualityMap = {
    '720p': 'hd' as const,
    '1080p': '1080' as const,
    '4k': '4k' as const,
  };

  const request: RenderRequest = {
    timeline,
    output: {
      format: 'mp4',
      resolution: qualityMap[options.quality],
      aspectRatio: options.aspectRatio,
      fps: 30,
      quality: 'high',
    },
  };

  if (!SHOTSTACK_API_KEY) {
    // Return mock response if no API key
    return {
      id: `mock-${Date.now()}`,
      status: 'queued',
    };
  }

  try {
    const response = await axios.post<RenderResponse>(
      `${SHOTSTACK_API_URL}/render`,
      request,
      {
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': SHOTSTACK_API_KEY,
        },
      }
    );

    return {
      id: response.data.response.id,
      status: response.data.response.status,
    };
  } catch (error) {
    console.error('Shotstack render error:', error);
    throw new Error('Failed to submit video for rendering');
  }
}

/**
 * Check render status
 */
export async function getRenderStatus(renderId: string): Promise<{
  status: string;
  url?: string;
  progress?: number;
}> {
  if (!SHOTSTACK_API_KEY || renderId.startsWith('mock-')) {
    // Return mock status
    return {
      status: 'done',
      url: 'https://example.com/mock-video.mp4',
      progress: 100,
    };
  }

  try {
    const response = await axios.get<RenderStatusResponse>(
      `${SHOTSTACK_API_URL}/render/${renderId}`,
      {
        headers: {
          'x-api-key': SHOTSTACK_API_KEY,
        },
      }
    );

    const statusProgress: Record<string, number> = {
      queued: 10,
      fetching: 30,
      rendering: 60,
      saving: 90,
      done: 100,
      failed: 0,
    };

    return {
      status: response.data.response.status,
      url: response.data.response.url,
      progress: statusProgress[response.data.response.status] || 0,
    };
  } catch (error) {
    console.error('Shotstack status error:', error);
    throw new Error('Failed to get render status');
  }
}

/**
 * Get all available templates
 */
export function getTemplates() {
  return Object.values(VIDEO_TEMPLATES);
}

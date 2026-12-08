import QRCode from 'qrcode';
import type { Format, Layer, Variables } from './types';

// Monta a arte no navegador a partir das camadas do template e dos dados da loja.
// Sem custo por arte e sem enviar nada para fora: o arquivo é gerado aqui e baixado direto.

export function fill(text: string, vars: Variables): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key: keyof Variables) => vars[key] ?? '');
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth || !line) {
      line = test;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last.length > 1 && ctx.measureText(last + '…').width > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = last + '…';
  return kept;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();
function loadImage(src: string) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      }),
    );
  }
  return imageCache.get(src)!;
}

// Os templates são desenhados no quadrado (post). Em story e status (vertical),
// as camadas da metade de cima descem um pouco e as da metade de baixo vão para o pé
// da arte; o fundo (primeira camada) estica para preencher tudo.
function frame(format: Format) {
  const { width, height } = format;
  const side = Math.min(width, height);
  const extra = height - side;
  return { ox: (width - side) / 2, oyTop: extra * 0.35, oyBottom: extra, side };
}

export async function renderCreative(
  canvas: HTMLCanvasElement,
  layers: Layer[],
  format: Format,
  vars: Variables,
  avatar: { src?: string | null; initials: string },
) {
  canvas.width = format.width;
  canvas.height = format.height;
  const ctx = canvas.getContext('2d')!;
  const { ox, oyTop, oyBottom, side } = frame(format);
  const X = (f: number) => ox + f * side;
  let oy = oyTop;
  const Y = (f: number) => oy + f * side;
  const S = (f: number) => f * side;
  const color = (c: string) => fill(c, vars);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (const [i, layer] of layers.entries()) {
    oy = layer.y >= 0.5 ? oyBottom : oyTop;
    ctx.save();
    switch (layer.type) {
      case 'rect': {
        if (layer.fill === 'transparent') break;
        ctx.globalAlpha = layer.opacity ?? 1;
        ctx.fillStyle = color(layer.fill);
        // O fundo cobre a arte inteira em qualquer formato.
        if (i === 0) ctx.fillRect(0, 0, canvas.width, canvas.height);
        else if (layer.radius) {
          roundRect(ctx, X(layer.x), Y(layer.y), S(layer.w), S(layer.h), S(layer.radius));
          ctx.fill();
        } else ctx.fillRect(X(layer.x), Y(layer.y), S(layer.w), S(layer.h));
        break;
      }
      case 'image': {
        const img = await loadImage(layer.src);
        ctx.drawImage(img, X(layer.x), Y(layer.y), S(layer.w), S(layer.h));
        break;
      }
      case 'avatar': {
        const size = S(layer.size);
        const cx = X(layer.x) + size / 2;
        const cy = Y(layer.y) + size / 2;
        ctx.beginPath();
        ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        if (avatar.src) {
          try {
            const img = await loadImage(avatar.src);
            ctx.drawImage(img, cx - size / 2, cy - size / 2, size, size);
            break;
          } catch {
            /* cai para as iniciais */
          }
        }
        ctx.fillStyle = vars.cor_primaria;
        ctx.fillRect(cx - size / 2, cy - size / 2, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `700 ${size * 0.38}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(avatar.initials, cx, cy);
        break;
      }
      case 'text': {
        const size = S(layer.size);
        ctx.font = `${layer.weight ?? 400} ${size}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
        ctx.fillStyle = color(layer.color);
        ctx.textBaseline = 'top';
        const align = layer.align ?? 'left';
        ctx.textAlign = align;
        const w = S(layer.w);
        const x = align === 'center' ? X(layer.x) + w / 2 : align === 'right' ? X(layer.x) + w : X(layer.x);
        const lines = wrapLines(ctx, fill(layer.text, vars), w, layer.maxLines ?? 4);
        lines.forEach((line, n) => ctx.fillText(line, x, Y(layer.y) + n * size * 1.18));
        break;
      }
      case 'qr': {
        const qr = document.createElement('canvas');
        await QRCode.toCanvas(qr, vars.link_rastreado, {
          width: Math.round(S(layer.size)),
          margin: 1,
          errorCorrectionLevel: 'M',
          color: { dark: layer.dark ?? '#000000', light: layer.light ?? '#FFFFFF' },
        });
        ctx.drawImage(qr, X(layer.x), Y(layer.y), S(layer.size), S(layer.size));
        break;
      }
    }
    ctx.restore();
  }
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename: string, type: 'png' | 'jpg') {
  const mime = type === 'png' ? 'image/png' : 'image/jpeg';
  const url = canvas.toDataURL(mime, 0.92);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.${type}`;
  a.click();
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('') || name.slice(0, 2).toUpperCase();
}

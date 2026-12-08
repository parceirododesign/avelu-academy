import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { storeLinks } from '../lib/config';
import { initials, renderCreative } from '../lib/render';
import type { Account, Format, Template, Variables } from '../lib/types';

export function variablesFor(account: Account, template: Template, cta?: string): Variables {
  const links = storeLinks(account.store_slug, template.id);
  return {
    nome_loja: account.display_name,
    link_loja: links.short,
    link_rastreado: links.tracked,
    whatsapp: account.whatsapp ?? '',
    cor_primaria: account.primary_color,
    chamada: cta ?? template.allowed_ctas[0] ?? 'Simule na minha loja',
  };
}

type Props = { template: Template; account: Account; format?: Format; cta?: string; className?: string };

const CreativePreview = forwardRef<HTMLCanvasElement | null, Props>(function CreativePreview(
  { template, account, format, cta, className },
  ref,
) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useImperativeHandle(ref, () => canvas.current!, []);
  const fmt = format ?? template.formats[0]!;

  useEffect(() => {
    if (!canvas.current) return;
    void renderCreative(canvas.current, template.layers, fmt, variablesFor(account, template, cta), {
      initials: initials(account.display_name),
    });
  }, [template, account, fmt, cta]);

  return <canvas ref={canvas} className={className ?? 'preview'} style={{ aspectRatio: `${fmt.width} / ${fmt.height}` }} />;
});

export default CreativePreview;

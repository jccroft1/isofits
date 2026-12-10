import type { SVGProps } from 'react';

type IconName = 'copy' | 'reset' | 'arrow' | 'download';

const paths: Record<IconName, string> = {
  copy: 'M9 9h11v12H9z M5 15H3V3h11v2',
  reset: 'M3 10a9 9 0 1 1 2 9 M3 4v6h6',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  download: 'M12 3v12 M7 10l5 5 5-5 M4 17v4h16v-4',
};

export default function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      <path d={paths[name]} />
    </svg>
  );
}

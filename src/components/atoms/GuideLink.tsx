import type { ComponentProps } from 'react';
import type { ExtraProps } from 'react-markdown';

export default function GuideLink({ href, children, node, ...props }: ComponentProps<'a'> & ExtraProps) {
  if (href?.startsWith('#')) {
    return (
      <a {...props} href={`#/help${href}`} onClick={(event) => {
        event.preventDefault();
        const heading = document.getElementById(decodeURIComponent(href.slice(1)));
        if (heading) {
          heading.scrollIntoView({ behavior: 'smooth' });
          heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      }}>
        {children}
      </a>
    );
  }
  return <a {...props} href={href}>{children}</a>;
}

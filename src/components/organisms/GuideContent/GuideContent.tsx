import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import GuideLink from '../../atoms/GuideLink/GuideLink';
import 'katex/dist/katex.min.css';
import './GuideContent.css';

export default function GuideContent({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex, rehypeSlug]}
      components={{
        a: GuideLink,
        h1: ({ children }) => <p className="guide-subtitle">{children}</p>,
        table: ({ children }) => <div className="table-scroll"><table>{children}</table></div>,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}

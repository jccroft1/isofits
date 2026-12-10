import './SkipLink.css';

interface SkipLinkProps {
  targetId: string;
}

export default function SkipLink({ targetId }: SkipLinkProps) {
  return (
    <a className="skip-link" href={`#${targetId}`} onClick={(event) => {
      event.preventDefault();
      document.getElementById(targetId)?.focus();
    }}>Skip to content</a>
  );
}

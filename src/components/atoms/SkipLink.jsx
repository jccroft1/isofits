import React from 'react';

export default function SkipLink({ targetId }) {
  return (
    <a className="skip-link" href={`#${targetId}`} onClick={(event) => {
      event.preventDefault();
      document.getElementById(targetId)?.focus();
    }}>Skip to content</a>
  );
}

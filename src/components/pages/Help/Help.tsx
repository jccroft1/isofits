import './Help.css';
import React from 'react';
import GuideContent from '../../organisms/GuideContent/GuideContent';
import guide from '../../../../docs/amesweb_iso286_guide.md?raw';

export default function Help() {
  return (
    <article className="guide">
      <h1>Tolerance Calculator Explained</h1>
      <GuideContent>{guide}</GuideContent>
    </article>
  );
}

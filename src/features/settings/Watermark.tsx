import React from 'react';
import { COPY } from '../../core/content/copy';

export const Watermark: React.FC = () => {
  return (
    <div className="athar-watermark" aria-hidden="true">
      <div className="athar-watermark__title">{COPY.brand.watermarkLine1}</div>
      <div className="athar-watermark__sub">{COPY.brand.watermarkLine2}</div>
    </div>
  );
};
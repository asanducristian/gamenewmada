import React from 'react';
import AssetSprite from './AssetSprite';

function StagePanel({ stageName, stageSrc }) {
  return (
    <aside className="stage-panel">
      <div className="stage-panel__header">
        <span className="stage-panel__eyebrow">Progress Visual</span>
        <strong>{stageName}</strong>
      </div>

      <div className="stage-panel__art">
        <AssetSprite
          src={stageSrc}
          alt={stageName}
          className="stage-panel__image"
          fallbackClassName="stage-panel__fallback"
          fallbackLabel={stageName}
        />
      </div>
    </aside>
  );
}

export default StagePanel;

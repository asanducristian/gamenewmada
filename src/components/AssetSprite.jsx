import React, { useEffect, useState } from 'react';

function AssetSprite({
  src,
  alt,
  className = '',
  fallbackClassName = '',
  fallbackLabel = '',
  style,
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div className={fallbackClassName} style={style} aria-label={alt} role="img">
        <span>{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      onError={() => setFailed(true)}
      draggable="false"
    />
  );
}

export default AssetSprite;

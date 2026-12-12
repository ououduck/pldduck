import React from 'react';

export const OFFICIAL_STATUS_BADGE_URL = 'https://status.pldduck.com/badge?theme=dark';

/** 官方实时状态徽章；状态与文案均由 Better Stack 提供。 */
export const OfficialStatusBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <iframe
    title="PLDDUCK 服务状态"
    src={OFFICIAL_STATUS_BADGE_URL}
    width="250"
    height="30"
    frameBorder="0"
    scrolling="no"
    style={{ colorScheme: 'normal' }}
    className={`block max-w-full border-0 ${className}`}
  />
);

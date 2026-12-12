import { OfficialStatusBadge } from '@/components/OfficialStatusBadge';
import { Widget } from './Widget';

export const StatusWidget = () => (
  <Widget id="home-status" title="服务状态" index={7} className="lg:col-span-6 xl:col-span-4">
    <div className="flex min-h-12 items-center">
      <OfficialStatusBadge />
    </div>
  </Widget>
);

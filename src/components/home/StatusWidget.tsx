import { OfficialStatusBadge } from '@/components/OfficialStatusBadge';
import { Widget } from './Widget';

const PROJECT_STATUSES = [
  { name: 'PLDDUCK', monitorId: '33g4l' },
  { name: 'PLDDUCK RandomPIC', monitorId: '33g50' },
  { name: 'PLDDUCK DownLoad', monitorId: '33g4z' },
  { name: 'PLDDUCK IMG', monitorId: '33g4w' },
] as const;

const PROJECT_STATUS_LINK = 'https://incidents.betterstack.com/?utm_source=status_badge';

export const StatusWidget = () => (
  <Widget id="home-status" title="服务状态" index={7} className="lg:col-span-6 xl:col-span-4">
    <div className="space-y-3">
      <section aria-label="PLDDUCK 整体状态" className="rounded-control bg-surface-muted p-3">
        <h3 className="mb-2 text-sm font-semibold text-content">PLDDUCK 整体状态：</h3>
        <OfficialStatusBadge />
      </section>

      <div className="grid gap-2 sm:grid-cols-2">
        {PROJECT_STATUSES.map(({ name, monitorId }) => (
          <section
            key={monitorId}
            role="group"
            aria-label={name}
            className="min-w-0 rounded-control bg-surface-muted p-3"
          >
            <h3 className="mb-2 truncate text-sm font-semibold text-content">{name}</h3>
            <a
              href={PROJECT_STATUS_LINK}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Better Stack Badge"
              className="inline-flex max-w-full items-center rounded-control focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-content"
            >
              <img
                src={`https://incidents.betterstack.com/status-badges/v1/monitor/${monitorId}.svg`}
                alt="Better Stack Badge"
                className="block h-auto max-w-full"
              />
            </a>
          </section>
        ))}
      </div>
    </div>
  </Widget>
);

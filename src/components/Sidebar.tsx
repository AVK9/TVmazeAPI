import ScheduleToday from './ScheduleToday';
import RecentlyAdded from './RecentlyAdded';

export default function Sidebar() {
  return (
    <aside className="flex w-full flex-col gap-6 lg:w-80 lg:shrink-0">
      <ScheduleToday />
      <RecentlyAdded />
    </aside>
  );
}

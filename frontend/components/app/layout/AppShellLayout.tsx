import Sidebar from '@/components/app/layout/Sidebar';
import RightSidebar from '@/components/app/layout/RightSidebar';
import {
  buildAppShellCenterSlotClassName,
  buildAppShellMainClassName,
  buildAppShellRowClassName,
} from '@/constants/appShellLayout';

type AppShellLayoutProps = Readonly<{
  children: React.ReactNode;
}>;

/** Left/right rails fixed on desktop; center column; tablet/mobile unchanged. */
export default function AppShellLayout({ children }: AppShellLayoutProps) {
  return (
    <div className="min-h-screen bg-black">
      <div className={buildAppShellRowClassName()}>
        <Sidebar />
        <div className={buildAppShellCenterSlotClassName()}>
          <div className={buildAppShellMainClassName()}>{children}</div>
        </div>
        <RightSidebar />
      </div>
    </div>
  );
}

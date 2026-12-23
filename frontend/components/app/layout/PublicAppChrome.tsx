import Sidebar from '@/components/app/layout/Sidebar';
import UnauthMobileBottomBar from '@/components/app/layout/UnauthMobileBottomBar';

/**
 * Signed-out app chrome: same sidebar as signed-in on tablet/desktop, bottom bar on phone.
 */
export default function PublicAppChrome({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <div className="min-h-screen bg-black">
        <div className="flex justify-center">
          <Sidebar />
          <div className="flex min-w-0 max-w-[600px] flex-1 flex-col pb-16 md:pb-0">{children}</div>
        </div>
      </div>
      <UnauthMobileBottomBar />
    </>
  );
}

import { AppHeader } from "@/components/app/app-header";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className="pb-32">{children}</main>
    </>
  );
}

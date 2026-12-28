export default function RoomsMainLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="content" data-lhk-route="rooms">
      {children}
    </main>
  );
}
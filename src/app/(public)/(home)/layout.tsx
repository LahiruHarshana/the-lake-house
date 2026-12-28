export default function HomeMainLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="content" data-lhk-route="home">
      {children}
    </main>
  );
}
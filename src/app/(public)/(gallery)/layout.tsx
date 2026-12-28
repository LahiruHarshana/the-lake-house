export default function GalleryMainLayout({ children }: { children: React.ReactNode }) {
  return (
    <main id="content" data-lhk-route="gallery">
      {children}
    </main>
  );
}
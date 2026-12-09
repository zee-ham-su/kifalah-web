import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { createClient } from '@supabase/supabase-js';
import { Camera, ArrowUpRight, MapPin } from 'lucide-react';
import descriptions from 'virtual:gallery-descriptions';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { usePageMeta } from '@/lib/usePageMeta';

type Photo = { name: string; url: string };

async function loadPhotos(): Promise<Photo[]> {
  const url = import.meta.env.VITE_GALLERY_SUPABASE_URL;
  const key = import.meta.env.VITE_GALLERY_SUPABASE_KEY;
  if (!url || !key) throw new Error('Gallery is not configured');

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const storage = supabase.storage.from('upload');
  const photos: Photo[] = [];
  const limit = 100;
  for (let offset = 0; ; offset += limit) {
    const { data, error } = await storage.list('', { limit, offset, sortBy: { column: 'name', order: 'asc' } });
    if (error) throw error;
    for (const file of data) {
      if (file.id && /\.(jpe?g|png|webp|avif|gif)$/i.test(file.name)) {
        photos.push({ name: file.name, url: storage.getPublicUrl(file.name).data.publicUrl });
      }
    }
    if (data.length < limit) break;
  }
  return photos;
}

function PhotoGrid({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState<number | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((photo, index) => {
          const description = descriptions[photo.name] || 'A photograph from Kifalah Foundation Ghana.';
          return (
            <figure key={photo.name} className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setSelected(index)}
                aria-label={`View photograph: ${description}`}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-emerald-50 text-emerald-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-700"
              >
                <img src={photo.url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span aria-hidden="true" className="absolute bottom-4 right-4 flex size-10 items-center justify-center rounded-full bg-white/90 text-emerald-950 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"><ArrowUpRight className="size-5" /></span>
              </button>
              <figcaption className="px-1 text-sm leading-relaxed text-muted-foreground">{description}</figcaption>
            </figure>
          );
        })}
      </div>
      <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}>
        <DialogContent className="max-w-5xl bg-background p-4 sm:p-6">
          <DialogTitle>Gallery photograph {selected !== null ? selected + 1 : ''}</DialogTitle>
          <DialogDescription>{selected !== null && photos[selected] ? descriptions[photos[selected].name] || 'A photograph from Kifalah Foundation Ghana.' : ''}</DialogDescription>
          {selected !== null && photos[selected] && (
            <img src={photos[selected].url} alt={descriptions[photos[selected].name] || 'A photograph from Kifalah Foundation Ghana.'} className="max-h-[70vh] w-full rounded-lg object-contain" />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function Gallery() {
  usePageMeta('Photo Gallery', 'Explore photographs from Kifalah Foundation Ghana.');
  const { data: photos, isLoading, isError, refetch } = useQuery({ queryKey: ['gallery-photos'], queryFn: loadPhotos, staleTime: 60_000 });

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <section className="bg-emerald-950 py-20 text-emerald-50 lg:py-28">
        <div className="container mx-auto px-4 text-center lg:px-8">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Kifalah Foundation Ghana</p>
          <h1 className="text-balance text-4xl font-bold md:text-5xl lg:text-6xl">Our work in pictures</h1>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-emerald-100">A glimpse into the people, places and moments at the heart of our work.</p>
        </div>
      </section>
      <section className="py-16 lg:py-24" aria-labelledby="gallery-heading">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-emerald-700">Through our lens</p>
              <h2 id="gallery-heading" className="text-3xl font-bold text-emerald-950 md:text-4xl">Photo gallery</h2>
              <a href="https://maps.app.goo.gl/mkzSd4cg32E4yYoK7?g_st=aw" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 underline underline-offset-4">
                <MapPin className="size-4" aria-hidden="true" /> View the school location on Google Maps <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
            {photos && photos.length > 0 && <p className="text-sm text-muted-foreground">{photos.length} {photos.length === 1 ? 'photograph' : 'photographs'}</p>}
          </div>
          {isLoading ? <p role="status" className="py-12 text-muted-foreground">Loading photographs...</p> : isError ? (
            <div role="alert" className="rounded-2xl border bg-card p-8 text-card-foreground">
              <p>We couldn&apos;t load the photographs right now.</p>
              <button type="button" onClick={() => refetch()} className="mt-4 font-semibold text-emerald-700 underline">Try again</button>
            </div>
          ) : photos?.length ? <PhotoGrid photos={photos} /> : (
            <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card px-6 py-16 text-center text-card-foreground">
              <Camera className="size-8 text-emerald-700" aria-hidden="true" />
              <p>No photographs have been added yet. Please check back soon.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

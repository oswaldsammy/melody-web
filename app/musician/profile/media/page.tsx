'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function MediaPage() {
  const [media, setMedia] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [userId, setUserId] = useState('');

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      setUserId(user.id);
      supabase.from('musician_media').select('*').eq('musician_id', user.id).order('sort_order')
        .then(({ data }) => setMedia(data ?? []));
    });
  }, []);

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !userId) return;
    setUploading(true);
    const supabase = createClient();
    const path = `${userId}/${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage.from('musician-photos').upload(path, file);
    if (uploadError) { alert(uploadError.message); setUploading(false); return; }
    const { data: { publicUrl } } = supabase.storage.from('musician-photos').getPublicUrl(path);
    await supabase.from('musician_media').insert({ musician_id: userId, media_type: 'photo', storage_path: publicUrl, sort_order: media.length });
    const { data } = await supabase.from('musician_media').select('*').eq('musician_id', userId).order('sort_order');
    setMedia(data ?? []);
    setUploading(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this photo?')) return;
    const supabase = createClient();
    await supabase.from('musician_media').delete().eq('id', id);
    setMedia(prev => prev.filter(m => m.id !== id));
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <Link href="/musician/profile" className="text-brand-primary hover:underline text-sm mb-6 inline-block">← Back</Link>
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-text-primary">Photos & Media</h1>
        <label className={`bg-brand-primary hover:bg-brand-dark text-text-primary font-semibold px-4 py-2 rounded-xl cursor-pointer transition-colors text-sm ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
          {uploading ? 'Uploading…' : '+ Add Photo'}
          <input type="file" accept="image/*" className="hidden" onChange={handleUpload} />
        </label>
      </div>

      {media.filter(m => m.media_type === 'photo').length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🖼️</p>
          <p className="text-text-muted text-lg">No photos yet</p>
          <p className="text-text-muted text-sm mt-1">Add photos to attract more clients</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {media.filter(m => m.media_type === 'photo').map((m) => (
            <div key={m.id} className="relative aspect-square group">
              <img src={m.storage_path} alt="" className="w-full h-full object-cover rounded-xl" />
              <button onClick={() => handleDelete(m.id)}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-status-error flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-text-primary text-xs font-bold">✕</span>
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

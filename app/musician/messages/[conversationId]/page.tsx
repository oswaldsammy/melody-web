import { createClient } from '@/lib/supabase/server';
import { ChatWindow } from '@/app/client/messages/[conversationId]/ChatWindow';

export default async function MusicianChat({ params }: { params: Promise<{ conversationId: string }> }) {
  const { conversationId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: messages } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at');

  return <ChatWindow conversationId={conversationId} initialMessages={messages ?? []} currentUserId={user!.id} backHref="/musician/messages" />;
}

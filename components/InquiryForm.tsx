'use client';

import { useState } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppStore } from '@/lib/store';
import { Send, CheckCircle2 } from 'lucide-react';

type InquiryKind = 'feedback' | 'support';

export function InquiryForm({
  kind,
  title,
  description,
}: {
  kind: InquiryKind;
  title: string;
  description: string;
}) {
  const { profile } = useAppStore();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.uid || !subject.trim() || !message.trim()) return;

    setIsSubmitting(true);
    setError('');

    try {
      await addDoc(collection(db, 'inquiries'), {
        userId: profile.uid,
        kind,
        subject: subject.trim(),
        message: message.trim(),
        createdAt: serverTimestamp(),
        status: 'open',
        userName: profile.displayName,
        userEmail: profile.email,
      });

      setSubject('');
      setMessage('');
      setIsSent(true);
    } catch (err) {
      console.error(err);
      setError('Não foi possível enviar agora. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-white rounded-3xl border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div>
          <h2 className="text-2xl font-extrabold text-foreground">{title}</h2>
          <p className="text-muted-foreground mt-1 leading-relaxed">{description}</p>
        </div>
        {isSent && (
          <div className="hidden sm:flex items-center gap-2 text-green-700 bg-green-50 border border-green-200 rounded-full px-3 py-1 text-[13px] font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            Enviado
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-[13px] font-semibold text-muted-foreground mb-2">Assunto</label>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all"
            placeholder={kind === 'feedback' ? 'O que podemos melhorar?' : 'Descreva sua dúvida ou problema'}
          />
        </div>

        <div>
          <label className="block text-[13px] font-semibold text-muted-foreground mb-2">Mensagem</label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={6}
            className="w-full rounded-2xl border border-border bg-background px-4 py-3 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all resize-none"
            placeholder="Escreva com detalhes."
          />
        </div>

        {error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">
            {error}
          </div>
        )}

        {isSent && (
          <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-[14px] text-green-700">
            Recebemos sua mensagem e ela foi salva para acompanhamento.
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-2">
          <p className="text-[13px] text-muted-foreground">
            {profile?.email ? `Enviado como ${profile.email}` : 'Faça login para enviar.'}
          </p>
          <button
            type="submit"
            disabled={isSubmitting || !profile?.uid || !subject.trim() || !message.trim()}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-white font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Send className="w-4 h-4" />
            {isSubmitting ? 'Enviando...' : 'Enviar'}
          </button>
        </div>
      </form>
    </section>
  );
}

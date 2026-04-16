'use client';

import { Lightbulb, MessageSquareText, Sparkles } from 'lucide-react';
import { TopNav } from '@/components/TopNav';
import { RequireAuth } from '@/components/RequireAuth';
import { InquiryForm } from '@/components/InquiryForm';

const ideas = [
  'Melhorar descoberta de perfis por interesse.',
  'Adicionar filtros no feed por tema e visibilidade.',
  'Criar atalhos mais claros para navegação no mobile.',
];

export default function FeedbackPage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="pt-[88px] px-4 sm:px-6 pb-10">
          <div className="mx-auto w-full max-w-[1100px] space-y-6">
            <section className="bg-white rounded-[32px] border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <MessageSquareText className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-black tracking-tight text-foreground">Dar feedback</h1>
                  <p className="text-muted-foreground mt-2 max-w-2xl">
                    Registre sugestões, fricções e ideias. Cada envio fica salvo como uma solicitação interna para revisão.
                  </p>
                </div>
              </div>
            </section>

            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
              <InquiryForm
                kind="feedback"
                title="Enviar sugestão"
                description="Conte o que pode melhorar e por quê. Quanto mais objetiva a ideia, mais fácil é priorizar."
              />

              <aside className="space-y-4">
                <section className="bg-white rounded-[28px] border border-border/50 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-bold text-foreground">Exemplos úteis</h2>
                  </div>
                  <ul className="space-y-3 text-[14px] text-muted-foreground leading-relaxed">
                    {ideas.map((idea) => (
                      <li key={idea} className="rounded-2xl bg-muted/40 px-4 py-3">
                        {idea}
                      </li>
                    ))}
                  </ul>
                </section>

                <section className="bg-primary/5 rounded-[28px] border border-primary/10 p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h3 className="font-bold text-foreground">Boa prática</h3>
                  </div>
                  <p className="text-[14px] text-muted-foreground leading-relaxed">
                    Se algo estiver quebrado, envie em Ajuda e suporte. Se for melhoria ou ajuste de UX, use esta página.
                  </p>
                </section>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </RequireAuth>
  );
}

'use client';

import Link from 'next/link';
import { HelpCircle, MessageSquareText, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { TopNav } from '@/components/TopNav';
import { RequireAuth } from '@/components/RequireAuth';
import { InquiryForm } from '@/components/InquiryForm';

const quickLinks = [
  {
    title: 'Encontrar pessoas',
    description: 'Veja perfis, siga contas e descubra novos contatos.',
    href: '/profiles',
    icon: Search,
  },
  {
    title: 'Abrir mensagens',
    description: 'Continue conversas e verifique chats existentes.',
    href: '/messages',
    icon: MessageSquareText,
  },
  {
    title: 'Privacidade da conta',
    description: 'Revise visibilidade do perfil e permissões.',
    href: '/settings/privacy',
    icon: ShieldCheck,
  },
];

export default function HelpPage() {
  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="pt-[88px] px-4 sm:px-6 pb-10">
          <div className="mx-auto w-full max-w-[1100px] space-y-6">
            <section className="bg-white rounded-[32px] border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <HelpCircle className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-black tracking-tight text-foreground">Ajuda e suporte</h1>
                  <p className="text-muted-foreground mt-2 max-w-2xl">
                    Encontre caminhos rápidos para o que já funciona no app e envie uma solicitação se algo precisar de atenção.
                  </p>
                </div>
              </div>
            </section>

            <section className="grid md:grid-cols-3 gap-4">
              {quickLinks.map((item) => (
                <Link
                  key={item.title}
                  href={item.href}
                  className="bg-white rounded-[28px] border border-border/50 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:border-primary/20 hover:shadow-[0_10px_25px_rgba(0,0,0,0.06)] transition-all"
                >
                  <div className="w-11 h-11 rounded-2xl bg-muted flex items-center justify-center text-foreground mb-4">
                    <item.icon className="w-5 h-5" />
                  </div>
                  <h2 className="text-lg font-bold text-foreground">{item.title}</h2>
                  <p className="text-[14px] text-muted-foreground mt-2 leading-relaxed">{item.description}</p>
                </Link>
              ))}
            </section>

            <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-start">
              <InquiryForm
                kind="support"
                title="Abrir chamado"
                description="Descreva o problema, a página em que aconteceu e o que você esperava ver. Isso salva sua solicitação no sistema do app."
              />

              <aside className="space-y-4">
                <section className="bg-white rounded-[28px] border border-border/50 p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Sparkles className="w-5 h-5 text-primary" />
                    <h2 className="text-xl font-bold text-foreground">Fluxos já funcionais</h2>
                  </div>
                  <ul className="space-y-3 text-[14px] text-muted-foreground leading-relaxed">
                    <li>Login e autenticação.</li>
                    <li>Feed, perfis e seguir/deixar de seguir.</li>
                    <li>Mensagens diretas.</li>
                    <li>Configurações de privacidade e acessibilidade.</li>
                  </ul>
                </section>

                <section className="bg-primary/5 rounded-[28px] border border-primary/10 p-6">
                  <h3 className="font-bold text-foreground mb-2">Antes de enviar</h3>
                  <p className="text-[14px] text-muted-foreground leading-relaxed">
                    Informe o máximo de contexto possível para facilitar o diagnóstico: tela, ação executada e, se houver, mensagem de erro.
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

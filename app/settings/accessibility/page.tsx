'use client';

import { useEffect, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { CheckCircle2, Eye, MoveHorizontal, Type } from 'lucide-react';
import { db } from '@/firebase';
import { TopNav } from '@/components/TopNav';
import { RequireAuth } from '@/components/RequireAuth';
import { useAppStore } from '@/lib/store';

export default function AccessibilityPage() {
  const { profile, setProfile } = useAppStore();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [focusModePreview, setFocusModePreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setReduceMotion(profile.reduceMotion ?? false);
    setLargeText(profile.largeText ?? false);
    setFocusModePreview(false);
  }, [profile]);

  const handleSave = async () => {
    if (!profile) return;

    setSaving(true);
    setSaved(false);

    try {
      const nextData = {
        reduceMotion,
        largeText,
        updatedAt: new Date(),
      };

      await updateDoc(doc(db, 'users', profile.uid), nextData as any);
      setProfile({ ...profile, ...nextData });
      setSaved(true);
      setTimeout(() => setSaved(false), 2400);
    } finally {
      setSaving(false);
    }
  };

  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="pt-[88px] px-4 sm:px-6 pb-10">
          <div className="mx-auto w-full max-w-[1100px] space-y-6">
            <section className="bg-white rounded-[32px] border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Eye className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-black tracking-tight text-foreground">Tela e acessibilidade</h1>
                  <p className="text-muted-foreground mt-2 max-w-2xl">
                    Ajuste leitura, animações e o modo de navegação para deixar a experiência mais confortável.
                  </p>
                </div>
                {saved && (
                  <div className="hidden sm:flex items-center gap-2 rounded-full bg-green-50 border border-green-200 text-green-700 px-3 py-1 text-[13px] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    Salvo
                  </div>
                )}
              </div>
            </section>

            <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-6 items-start">
              <section className="space-y-4">
                <SettingsCard
                  icon={Type}
                  title="Leitura"
                  description="Aumente a legibilidade do conteúdo e do menu."
                >
                  <ToggleRow label="Texto maior" checked={largeText} onChange={setLargeText} />
                </SettingsCard>

                <SettingsCard
                  icon={MoveHorizontal}
                  title="Animações"
                  description="Reduza efeitos visuais para um uso mais estável."
                >
                  <ToggleRow label="Reduzir movimento" checked={reduceMotion} onChange={setReduceMotion} />
                </SettingsCard>

                <SettingsCard
                  icon={Eye}
                  title="Pré-visualização"
                  description="Veja como o app fica com suas preferências."
                >
                  <button
                    type="button"
                    onClick={() => setFocusModePreview((current) => !current)}
                    className="w-full rounded-2xl border border-border/50 bg-background px-4 py-3 text-left text-[14px] font-medium text-foreground hover:border-primary/20 transition-colors"
                  >
                    {focusModePreview ? 'Desativar visualização simplificada' : 'Ativar visualização simplificada'}
                  </button>
                  <div className={`mt-4 rounded-2xl border border-border/50 p-4 ${focusModePreview ? 'bg-muted/30' : 'bg-background'}`}>
                    <p className={`${largeText ? 'text-[16px]' : 'text-[14px]'} text-foreground font-medium`}>
                      Este bloco simula como o texto e a navegação ficam com suas preferências atuais.
                    </p>
                    <p className={`mt-2 text-muted-foreground ${reduceMotion ? 'transition-none' : 'transition-all'}`}>
                      O conteúdo continua funcional, mas com menos distrações visuais quando essa opção estiver ativa.
                    </p>
                  </div>
                </SettingsCard>
              </section>

              <aside className="space-y-4">
                <div className="bg-white rounded-[28px] border border-border/50 p-6">
                  <h2 className="font-bold text-lg text-foreground mb-3">Resumo</h2>
                  <ul className="space-y-3 text-[14px] text-muted-foreground">
                    <li>Texto maior: {largeText ? 'ativado' : 'desativado'}</li>
                    <li>Reduzir movimento: {reduceMotion ? 'ativado' : 'desativado'}</li>
                    <li>Visualização: {focusModePreview ? 'ligada' : 'desligada'}</li>
                  </ul>

                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="mt-6 w-full rounded-full bg-primary px-5 py-3 text-white font-semibold hover:bg-primary-hover transition-colors disabled:opacity-50"
                  >
                    {saving ? 'Salvando...' : 'Salvar alterações'}
                  </button>
                </div>

                <div className="bg-primary/5 rounded-[28px] border border-primary/10 p-6">
                  <h3 className="font-bold text-foreground mb-2">Persistência</h3>
                  <p className="text-[14px] leading-relaxed text-muted-foreground">
                    Essas preferências são gravadas no perfil do usuário e reaplicadas quando ele retorna ao app.
                  </p>
                </div>
              </aside>
            </div>
          </div>
        </main>
      </div>
    </RequireAuth>
  );
}

function SettingsCard({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: any;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-white rounded-[28px] border border-border/50 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-6">
      <div className="flex items-start gap-4 mb-5">
        <div className="w-11 h-11 rounded-2xl bg-muted flex items-center justify-center text-foreground shrink-0">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-foreground">{title}</h2>
          <p className="text-[14px] text-muted-foreground mt-1">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-4 rounded-2xl border border-border/50 bg-background px-4 py-3">
      <span className="text-[14px] font-medium text-foreground">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`w-12 h-7 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-muted'}`}
      >
        <span
          className={`block w-5 h-5 bg-white rounded-full transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </label>
  );
}

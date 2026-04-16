'use client';

import { useEffect, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { CheckCircle2, Eye, Mail, MessageCircle, Shield } from 'lucide-react';
import { db } from '@/firebase';
import { TopNav } from '@/components/TopNav';
import { RequireAuth } from '@/components/RequireAuth';
import { useAppStore } from '@/lib/store';

export default function PrivacyPage() {
  const { profile, setProfile } = useAppStore();
  const [profileVisibility, setProfileVisibility] = useState<'public' | 'private'>('public');
  const [allowMessagesFromEveryone, setAllowMessagesFromEveryone] = useState(true);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setProfileVisibility(profile.profileVisibility || 'public');
    setAllowMessagesFromEveryone(profile.allowMessagesFromEveryone ?? true);
    setShowOnlineStatus(profile.showOnlineStatus ?? true);
    setEmailNotifications(profile.emailNotifications ?? true);
  }, [profile]);

  const handleSave = async () => {
    if (!profile) return;

    setSaving(true);
    setSaved(false);

    try {
      const nextData = {
        profileVisibility,
        allowMessagesFromEveryone,
        showOnlineStatus,
        emailNotifications,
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
          <div className="mx-auto w-full max-w-[980px]">
            <section className="bg-white rounded-[32px] border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Shield className="w-7 h-7" />
                </div>
                <div className="flex-1">
                  <h1 className="text-3xl font-black tracking-tight text-foreground">Configurações e privacidade</h1>
                  <p className="text-muted-foreground mt-2 max-w-2xl">
                    Ajuste como seu perfil aparece, quem pode falar com você e quais notificações você quer receber.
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

            <div className="grid lg:grid-cols-[1.3fr_0.7fr] gap-6">
              <section className="space-y-4">
                <SettingsCard
                  icon={Eye}
                  title="Visibilidade do perfil"
                  description="Defina se o seu perfil fica público ou mais reservado."
                >
                  <div className="flex rounded-2xl bg-muted/40 p-1">
                    <OptionButton active={profileVisibility === 'public'} onClick={() => setProfileVisibility('public')}>
                      Público
                    </OptionButton>
                    <OptionButton active={profileVisibility === 'private'} onClick={() => setProfileVisibility('private')}>
                      Privado
                    </OptionButton>
                  </div>
                </SettingsCard>

                <SettingsCard
                  icon={MessageCircle}
                  title="Mensagens"
                  description="Escolha quem pode te mandar mensagens diretas."
                >
                  <ToggleRow
                    label="Permitir mensagens de qualquer pessoa"
                    checked={allowMessagesFromEveryone}
                    onChange={setAllowMessagesFromEveryone}
                  />
                </SettingsCard>

                <SettingsCard
                  icon={Mail}
                  title="Notificações"
                  description="Controle os e-mails e avisos que chegam até você."
                >
                  <ToggleRow
                    label="Mostrar status online"
                    checked={showOnlineStatus}
                    onChange={setShowOnlineStatus}
                  />
                  <div className="mt-3">
                    <ToggleRow
                      label="Receber notificações por e-mail"
                      checked={emailNotifications}
                      onChange={setEmailNotifications}
                    />
                  </div>
                </SettingsCard>
              </section>

              <aside className="space-y-4">
                <div className="bg-white rounded-[28px] border border-border/50 p-6">
                  <h2 className="font-bold text-lg text-foreground mb-3">Resumo</h2>
                  <ul className="space-y-3 text-[14px] text-muted-foreground">
                    <li>Perfil: {profileVisibility === 'public' ? 'público' : 'privado'}</li>
                    <li>Mensagens: {allowMessagesFromEveryone ? 'abertas' : 'limitadas'}</li>
                    <li>Status online: {showOnlineStatus ? 'visível' : 'oculto'}</li>
                    <li>E-mail: {emailNotifications ? 'ativado' : 'desativado'}</li>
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
                  <h3 className="font-bold text-foreground mb-2">O que muda</h3>
                  <p className="text-[14px] leading-relaxed text-muted-foreground">
                    Essas preferências são gravadas no seu perfil e reaparecem quando você acessar a conta em outro dispositivo.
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

function OptionButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-2xl px-4 py-3 text-[14px] font-semibold transition-colors ${
        active ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'
      }`}
    >
      {children}
    </button>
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

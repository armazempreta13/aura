'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { collection, getDocs } from 'firebase/firestore';
import { Search, Users, Sparkles } from 'lucide-react';
import { db } from '@/firebase';
import { TopNav } from '@/components/TopNav';
import { RequireAuth } from '@/components/RequireAuth';
import { useAppStore } from '@/lib/store';

export default function ProfilesPage() {
  const { profile } = useAppStore();
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [queryText, setQueryText] = useState('');

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'users'));
        const resolved = snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() as any) })) as any[];
        resolved.sort((a, b) => (b.followersCount || 0) - (a.followersCount || 0));
        setUsers(resolved);
      } finally {
        setLoading(false);
      }
    };

    loadUsers();
  }, []);

  const visibleUsers = useMemo(() => {
    const text = queryText.trim().toLowerCase();
    if (!text) return users;

    return users.filter((user) => {
      const name = String(user.displayName || '').toLowerCase();
      const bio = String(user.bio || '').toLowerCase();
      const interests = Array.isArray(user.interests) ? user.interests.join(' ').toLowerCase() : '';
      return name.includes(text) || bio.includes(text) || interests.includes(text);
    });
  }, [users, queryText]);

  return (
    <RequireAuth>
      <div className="min-h-screen bg-background">
        <TopNav />
        <main className="pt-[88px] px-4 sm:px-6 pb-10">
          <div className="mx-auto w-full max-w-[1120px]">
            <section className="bg-white rounded-[32px] border border-border/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-6 sm:p-8 mb-6">
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-6">
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-[13px] font-semibold mb-3">
                    <Users className="w-4 h-4" />
                    Diretório de perfis
                  </div>
                  <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">Ver todos os perfis</h1>
                  <p className="text-muted-foreground mt-2 max-w-2xl">
                    Explore pessoas da comunidade, encontre interesses em comum e abra perfis com um clique.
                  </p>
                </div>

                <div className="w-full lg:w-[360px] relative">
                  <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    value={queryText}
                    onChange={(e) => setQueryText(e.target.value)}
                    className="w-full rounded-full border border-border bg-background pl-10 pr-4 py-3 focus:outline-none focus:ring-4 focus:ring-primary/10 focus:border-primary/30 transition-all"
                    placeholder="Buscar por nome, bio ou interesse"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                <StatCard label="Perfis" value={users.length} />
                <StatCard label="Visíveis" value={visibleUsers.length} />
                <StatCard label="Seu perfil" value={profile?.displayName || 'Ativo'} />
                <StatCard label="Status" value="Online" />
              </div>
            </section>

            {loading ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-48 rounded-[28px] border border-border/50 bg-white animate-pulse" />
                ))}
              </div>
            ) : visibleUsers.length > 0 ? (
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {visibleUsers.map((user) => {
                  const isMe = profile?.uid === user.uid;
                  return (
                    <Link
                      key={user.uid}
                      href={`/profile/${user.uid}`}
                      className="group bg-white rounded-[28px] border border-border/50 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-5 hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.08)] transition-all"
                    >
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden bg-muted shrink-0">
                          {user.photoURL ? (
                            <img src={user.photoURL} alt={user.displayName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center font-bold text-primary bg-primary/10">
                              {String(user.displayName || 'U').charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h2 className="font-bold text-[18px] text-foreground truncate">{user.displayName}</h2>
                            {isMe && (
                              <span className="rounded-full bg-primary/10 text-primary text-[11px] font-semibold px-2 py-0.5">
                                Você
                              </span>
                            )}
                          </div>
                          <p className="text-[14px] text-muted-foreground truncate">
                            {user.bio || 'Sem bio por enquanto.'}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 mb-4">
                        {(user.interests || []).slice(0, 3).map((interest: string) => (
                          <span key={interest} className="rounded-full bg-muted px-3 py-1 text-[12px] font-medium text-foreground">
                            {interest}
                          </span>
                        ))}
                      </div>

                      <div className="flex items-center justify-between text-[13px] text-muted-foreground">
                        <span>{user.followersCount || 0} seguidores</span>
                        <span>{user.followingCount || 0} seguindo</span>
                        <span className="inline-flex items-center gap-1 text-primary font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                          <Sparkles className="w-3.5 h-3.5" />
                          Abrir
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-[28px] border border-border/50 p-12 text-center">
                <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground/40" />
                <h2 className="text-2xl font-bold text-foreground mb-2">Nenhum perfil encontrado</h2>
                <p className="text-muted-foreground">Tente outro termo de busca.</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </RequireAuth>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl bg-muted/40 border border-border/40 px-4 py-3">
      <div className="text-[12px] uppercase tracking-[0.18em] text-muted-foreground font-semibold">{label}</div>
      <div className="mt-1 text-lg font-bold text-foreground">{value}</div>
    </div>
  );
}

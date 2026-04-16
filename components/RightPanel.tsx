'use client';

import { Search, MoreHorizontal, Sparkles, TrendingUp } from 'lucide-react';

export function RightPanel() {
  const contacts = [
    'Alice Smith', 'Bob Johnson', 'Charlie Brown', 'Diana Prince', 'Evan Wright'
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Spotlight */}
      <div className="bg-white rounded-2xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-border/50">
        <div className="flex items-center gap-2 mb-4">
          <Sparkles className="w-4 h-4 text-accent" />
          <h3 className="font-semibold text-[14px] text-foreground">Spotlight</h3>
        </div>
        
        <div className="group cursor-pointer">
          <div className="w-full h-[140px] rounded-xl bg-gray-100 overflow-hidden mb-3 relative">
            <img src="https://picsum.photos/seed/design/400/200" alt="Spotlight" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
            <div className="absolute top-2 right-2 bg-black/50 backdrop-blur-md text-white text-[10px] px-2 py-1 rounded-md font-medium uppercase tracking-wider">
              Featured
            </div>
          </div>
          <h4 className="font-semibold text-[15px] text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">The Future of UI Design</h4>
          <p className="text-[13px] text-muted-foreground line-clamp-2">Explore the latest trends in glassmorphism, neo-brutalism, and spatial interfaces.</p>
        </div>
      </div>

      {/* Trending Topics */}
      <div className="bg-white rounded-2xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-border/50">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-[14px] text-foreground">Trending Now</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {['#DesignSystem', '#React2026', '#AIStudio', '#WebDev'].map(tag => (
            <span key={tag} className="px-3 py-1.5 bg-muted/50 hover:bg-primary/10 hover:text-primary text-muted-foreground text-[13px] rounded-lg cursor-pointer transition-colors font-medium">
              {tag}
            </span>
          ))}
        </div>
      </div>

      {/* Active Connections */}
      <div>
        <div className="flex justify-between items-center mb-3 px-1">
          <h3 className="font-semibold text-[14px] text-muted-foreground uppercase tracking-wider">Active Now</h3>
          <button className="text-muted-foreground hover:text-primary transition-colors">
            <Search className="w-4 h-4" />
          </button>
        </div>
        
        <div className="flex flex-col gap-1">
          {contacts.map((name, i) => (
            <button key={name} className="flex items-center gap-3 w-full p-2 rounded-xl hover:bg-white hover:shadow-sm transition-all group">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden ring-2 ring-transparent group-hover:ring-primary/20 transition-all">
                  <img src={`https://picsum.photos/seed/${name.replace(' ', '')}/100/100`} alt={name} className="w-full h-full object-cover" />
                </div>
                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-background"></div>
              </div>
              <span className="font-medium text-[14px] text-foreground">{name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

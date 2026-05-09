import { Header } from "../components/Header";
import { ASSETS } from "../lib/seedAssets";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Play, Download, ExternalLink, Music, Image as ImageIcon, FileBox, Video } from "lucide-react";
import { Button } from "../components/ui/button";

const Stat = ({ label, value }) => (
  <div className="bg-[#121212] border border-zinc-800 rounded-xl p-5">
    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-500">{label}</div>
    <div className="font-display text-3xl font-bold mt-2">{value}</div>
  </div>
);

export default function Assets() {
  return (
    <div data-testid="assets-page">
      <Header
        title="Asset Organizer"
        subtitle="All your studio's media in one place"
        action={<Button className="bg-orange-500 hover:bg-orange-600 h-9 rounded-md" data-testid="upload-asset-btn">Upload</Button>}
      />
      <div className="px-8 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Stat label="Videos" value={ASSETS.videos.length} />
          <Stat label="Thumbnails" value={ASSETS.thumbnails.length} />
          <Stat label="Brand kits" value={ASSETS.brand.length} />
          <Stat label="Music & SFX" value={ASSETS.music.length} />
        </div>

        <Tabs defaultValue="videos">
          <TabsList data-testid="asset-tabs" className="bg-[#121212] border border-zinc-800 rounded-md p-1 mb-5">
            <TabsTrigger value="videos" data-testid="tab-videos" className="data-[state=active]:bg-zinc-800 rounded-sm"><Video className="w-3.5 h-3.5 mr-1.5" /> Videos</TabsTrigger>
            <TabsTrigger value="thumbnails" data-testid="tab-thumbnails" className="data-[state=active]:bg-zinc-800 rounded-sm"><ImageIcon className="w-3.5 h-3.5 mr-1.5" /> Thumbnails</TabsTrigger>
            <TabsTrigger value="brand" data-testid="tab-brand" className="data-[state=active]:bg-zinc-800 rounded-sm"><FileBox className="w-3.5 h-3.5 mr-1.5" /> Brand kit</TabsTrigger>
            <TabsTrigger value="music" data-testid="tab-music" className="data-[state=active]:bg-zinc-800 rounded-sm"><Music className="w-3.5 h-3.5 mr-1.5" /> Music & SFX</TabsTrigger>
          </TabsList>

          <TabsContent value="videos" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ASSETS.videos.map((v) => (
                <a key={v.id} href={v.url} target="_blank" rel="noreferrer" className="group bg-[#121212] border border-zinc-800 rounded-xl overflow-hidden hover:-translate-y-0.5 hover:border-zinc-700 transition-all">
                  <div className="aspect-video relative overflow-hidden">
                    <img src={v.thumb} alt={v.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                      <div className="h-12 w-12 rounded-full bg-orange-500 flex items-center justify-center opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all">
                        <Play className="w-5 h-5 text-white fill-white" />
                      </div>
                    </div>
                    <span className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded text-[11px] font-mono">{v.duration}</span>
                  </div>
                  <div className="p-4">
                    <div className="text-[14px] text-white truncate">{v.title}</div>
                    <div className="flex items-center justify-between mt-1.5">
                      <span className="text-[11px] text-zinc-500 font-mono uppercase tracking-wider">{v.platform}</span>
                      <span className="text-[11px] text-zinc-500">{v.updated}</span>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="thumbnails" className="mt-0">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {ASSETS.thumbnails.map((t) => (
                <div key={t.id} className="bg-[#121212] border border-zinc-800 rounded-xl overflow-hidden hover:-translate-y-0.5 hover:border-zinc-700 transition-all group">
                  <div className="aspect-video overflow-hidden"><img src={t.url} alt={t.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /></div>
                  <div className="p-3">
                    <div className="text-[13px] text-white truncate">{t.title}</div>
                    <div className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mt-0.5">{t.platform}</div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="brand" className="mt-0">
            <div className="bg-[#121212] border border-zinc-800 rounded-xl overflow-hidden">
              {ASSETS.brand.map((b) => (
                <div key={b.id} className="flex items-center gap-4 px-5 py-4 border-b border-zinc-800 last:border-0 hover:bg-zinc-900/40">
                  <div className="h-10 w-10 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center font-mono text-[10px] text-orange-400">{b.type}</div>
                  <div className="flex-1">
                    <div className="text-[14px] text-white">{b.title}</div>
                    <div className="text-[11px] text-zinc-500 font-mono mt-0.5">{b.size}</div>
                  </div>
                  <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white"><Download className="w-3.5 h-3.5 mr-1.5" /> Download</Button>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="music" className="mt-0">
            <div className="bg-[#121212] border border-zinc-800 rounded-xl overflow-hidden">
              {ASSETS.music.map((m) => (
                <a key={m.id} href={m.url} target="_blank" rel="noreferrer" className="flex items-center gap-4 px-5 py-4 border-b border-zinc-800 last:border-0 hover:bg-zinc-900/40 group">
                  <div className="h-10 w-10 rounded-md bg-orange-500/10 border border-orange-500/30 flex items-center justify-center"><Play className="w-3.5 h-3.5 text-orange-400 fill-orange-400" /></div>
                  <div className="flex-1">
                    <div className="text-[14px] text-white">{m.title}</div>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500 font-mono mt-0.5">
                      <span className="uppercase tracking-wider">{m.source}</span><span className="divider-dot" /><span>{m.duration}</span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-zinc-500 group-hover:text-orange-500" />
                </a>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

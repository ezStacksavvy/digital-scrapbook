import React, { useState, useEffect, useRef } from 'react';
import { Heart, Plus, Image as ImageIcon, Mic, PenTool, Search, Calendar, X, Play, Pause, Trash2, Edit2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/sonner";
import { toast } from "sonner";

// --- Mock Data & Types ---
const INITIAL_MEMORIES = [
  {
    id: '1',
    type: 'photo',
    title: 'Our First Coffee Date',
    content: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?q=80&w=1000&auto=format&fit=crop',
    date: '2023-10-15',
    note: 'The latte art was almost as cute as you.',
    author: 'Alex'
  },
  {
    id: '2',
    type: 'note',
    title: 'Morning Thought',
    content: 'Just wanted to say I love waking up knowing you exist.',
    date: '2023-10-16',
    author: 'Sam'
  },
  {
    id: '3',
    type: 'voice',
    title: 'Rainy Day Song',
    content: null, // In a real app, this would be a URL
    date: '2023-10-20',
    duration: '0:45',
    author: 'Alex'
  },
  {
    id: '4',
    type: 'photo',
    title: 'Beach Sunset',
    content: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?q=80&w=1000&auto=format&fit=crop',
    date: '2023-11-05',
    note: 'Take me back to this moment.',
    author: 'Sam'
  }
];

// --- Components ---

const VoiceRecorder = ({ onRecordingComplete }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);

  useEffect(() => {
    let interval;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } else {
      setRecordingTime(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        onRecordingComplete(url);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      toast.error("Could not access microphone");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-secondary/20 rounded-xl border-2 border-dashed border-secondary">
      <div className="text-2xl font-mono mb-4 text-primary font-bold">
        {isRecording ? formatTime(recordingTime) : "Ready to Record"}
      </div>
      <Button
        size="lg"
        variant={isRecording ? "destructive" : "default"}
        className={cn("rounded-full w-16 h-16 transition-all duration-300", isRecording && "animate-pulse scale-110")}
        onClick={isRecording ? stopRecording : startRecording}
      >
        {isRecording ? <div className="w-6 h-6 bg-white rounded-sm" /> : <Mic className="w-8 h-8" />}
      </Button>
      <p className="mt-4 text-sm text-muted-foreground">
        {isRecording ? "Recording... Tap to stop" : "Tap mic to start recording"}
      </p>
    </div>
  );
};

const MemoryCard = ({ memory, onDelete }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Random rotation for polaroid effect
  const rotationClass = React.useMemo(() => {
    const rotations = ['rotate-1', '-rotate-1', 'rotate-2', '-rotate-2', 'rotate-0'];
    return rotations[Math.floor(Math.random() * rotations.length)];
  }, []);

  return (
    <div className={cn("break-inside-avoid mb-6 group relative", rotationClass)}>
      <Card className="overflow-hidden border-none shadow-soft hover:shadow-lg transition-all duration-300 bg-white">
        {/* Tape Effect */}
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-8 bg-secondary/40 backdrop-blur-[1px] rotate-[-2deg] z-10 shadow-sm opacity-80" />
        
        <CardHeader className="p-4 pb-2">
          <div className="flex justify-between items-start">
            <div>
              <h3 className="font-serif text-xl font-bold text-foreground leading-tight">{memory.title}</h3>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <Calendar className="w-3 h-3" /> {memory.date} • {memory.author}
              </p>
            </div>
            <Badge variant="secondary" className="capitalize text-xs font-normal bg-secondary/50 text-secondary-foreground hover:bg-secondary/60">
              {memory.type}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-2">
          {memory.type === 'photo' && (
            <div className="space-y-3">
              <div className="relative aspect-[4/5] overflow-hidden rounded-md border-4 border-white shadow-inner bg-muted">
                <img 
                  src={memory.content} 
                  alt={memory.title} 
                  className="object-cover w-full h-full transition-transform duration-700 hover:scale-105"
                />
              </div>
              {memory.note && (
                <p className="font-hand text-xl text-foreground/80 text-center leading-relaxed">
                  "{memory.note}"
                </p>
              )}
            </div>
          )}

          {memory.type === 'note' && (
            <div className="bg-yellow-50/50 p-6 rounded-lg border border-yellow-100/50 relative overflow-hidden">
               {/* Lined paper effect */}
               <div className="absolute inset-0 pointer-events-none opacity-10" 
                    style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px)', backgroundSize: '100% 24px' }}>
               </div>
               <p className="font-serif text-lg leading-loose text-foreground/90 whitespace-pre-wrap relative z-10">
                 {memory.content}
               </p>
            </div>
          )}

          {memory.type === 'voice' && (
            <div className="bg-accent/30 p-4 rounded-xl flex flex-col items-center justify-center gap-4 py-8">
              <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center shadow-sm">
                <Mic className="w-8 h-8 text-primary/60" />
              </div>
              {memory.content ? (
                <>
                  <audio ref={audioRef} src={memory.content} onEnded={() => setIsPlaying(false)} className="hidden" />
                  <Button 
                    onClick={togglePlay}
                    variant="outline" 
                    size="icon"
                    className="w-12 h-12 rounded-full border-primary/20 hover:bg-primary/10 hover:text-primary"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1" />}
                  </Button>
                  <span className="text-xs font-mono text-muted-foreground">Voice Note • {memory.duration || 'Audio'}</span>
                </>
              ) : (
                <span className="text-sm text-muted-foreground italic">Audio unavailable in demo</span>
              )}
            </div>
          )}
        </CardContent>
        
        <CardFooter className="p-2 flex justify-end opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => onDelete(memory.id)}>
            <Trash2 className="w-4 h-4" />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
};

const AddMemoryDialog = ({ isOpen, onClose, onAdd }) => {
  const [type, setType] = useState('note');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [voiceUrl, setVoiceUrl] = useState(null);

  const handleSubmit = () => {
    if (!title) {
      toast.error("Please add a title for your memory");
      return;
    }

    let finalContent = content;
    if (type === 'photo' && photoPreview) {
      finalContent = photoPreview;
    } else if (type === 'voice' && voiceUrl) {
      finalContent = voiceUrl;
    }

    onAdd({
      type,
      title,
      content: finalContent,
      note: type === 'photo' ? content : undefined, // Use content as caption for photos
      date: new Date().toISOString().split('T')[0],
      author: 'You' // Mock user
    });
    
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setPhotoFile(null);
    setPhotoPreview(null);
    setVoiceUrl(null);
    setType('note');
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-white/95 backdrop-blur-sm border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl text-center text-primary">Add a New Memory</DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="note" value={type} onValueChange={setType} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6 bg-secondary/30">
            <TabsTrigger value="note" className="data-[state=active]:bg-white data-[state=active]:text-primary font-serif">Note</TabsTrigger>
            <TabsTrigger value="photo" className="data-[state=active]:bg-white data-[state=active]:text-primary font-serif">Photo</TabsTrigger>
            <TabsTrigger value="voice" className="data-[state=active]:bg-white data-[state=active]:text-primary font-serif">Voice</TabsTrigger>
          </TabsList>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-muted-foreground">Title</Label>
              <Input 
                id="title" 
                placeholder="Give this memory a name..." 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="border-primary/20 focus-visible:ring-primary/30 font-serif text-lg"
              />
            </div>

            <TabsContent value="note" className="mt-0">
              <div className="space-y-2">
                <Label htmlFor="note-content" className="text-muted-foreground">Your Message</Label>
                <Textarea 
                  id="note-content" 
                  placeholder="Write something sweet..." 
                  className="min-h-[150px] border-primary/20 focus-visible:ring-primary/30 resize-none"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="photo" className="mt-0">
              <div className="space-y-4">
                <div className="flex items-center justify-center w-full">
                  <label htmlFor="photo-upload" className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer bg-secondary/10 border-secondary hover:bg-secondary/20 transition-colors">
                    {photoPreview ? (
                      <img src={photoPreview} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                    ) : (
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <ImageIcon className="w-10 h-10 text-muted-foreground mb-2" />
                        <p className="text-sm text-muted-foreground">Click to upload photo</p>
                      </div>
                    )}
                    <input id="photo-upload" type="file" className="hidden" accept="image/*" onChange={handlePhotoChange} />
                  </label>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="photo-caption" className="text-muted-foreground">Caption (Optional)</Label>
                  <Input 
                    id="photo-caption" 
                    placeholder="Add a little note..." 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="border-primary/20"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="voice" className="mt-0">
              <div className="space-y-4">
                <VoiceRecorder onRecordingComplete={setVoiceUrl} />
                {voiceUrl && (
                  <div className="text-center text-sm text-green-600 font-medium animate-in fade-in slide-in-from-bottom-2">
                    Voice note recorded successfully!
                  </div>
                )}
              </div>
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="sm:justify-center mt-4">
          <Button onClick={handleSubmit} className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-white rounded-full px-8 py-6 text-lg font-serif shadow-lg hover:shadow-xl transition-all">
            Save Memory <Heart className="w-5 h-5 ml-2 fill-current" />
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// --- Main App Component ---

export default function App() {
  const [memories, setMemories] = useState(INITIAL_MEMORIES);
  const [activeFilter, setActiveFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState('Alex'); // Mock user toggle

  const handleFilterChange = (newFilter) => {
    console.log("Changing filter to:", newFilter);
    setActiveFilter(newFilter);
  };

  const handleAddMemory = (newMemory) => {
    const memoryWithId = {
      ...newMemory,
      id: Date.now().toString(),
      author: currentUser
    };
    setMemories([memoryWithId, ...memories]);
    toast.success("Memory saved to your journal!");
  };

  const handleDeleteMemory = (id) => {
    setMemories(memories.filter(m => m.id !== id));
    toast.success("Memory removed.");
  };

  const filteredMemories = memories.filter(memory => {
    const matchesType = activeFilter === 'all' || memory.type === activeFilter;
    const matchesSearch = memory.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (memory.note && memory.note.toLowerCase().includes(searchQuery.toLowerCase())) ||
                          (memory.content && typeof memory.content === 'string' && memory.content.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  // Split memories into columns for masonry layout
  const columns = [[], [], []];
  filteredMemories.forEach((memory, i) => {
    columns[i % 3].push(memory);
  });

  return (
    <div className="min-h-screen bg-background pb-20">
      <Toaster position="top-center" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 w-full backdrop-blur-md bg-white/70 border-b border-border/40">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
      {/* Debug Info */}
      <div id="debug-info" className="fixed bottom-0 left-0 bg-black/80 text-white p-2 text-xs z-[100] pointer-events-none opacity-50">
        Filter: {activeFilter} | Count: {filteredMemories.length} | Types: {filteredMemories.map(m => m.type).join(', ')}
      </div>
            <div className="bg-primary/10 p-2 rounded-full">
              <Heart className="w-6 h-6 text-primary fill-primary animate-pulse" />
            </div>
            <h1 className="font-serif text-2xl md:text-3xl font-bold text-foreground tracking-tight">
              Our <span className="text-primary">Journal</span>
            </h1>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <nav className="flex gap-1 bg-secondary/20 p-1 rounded-full">
              {['all', 'photo', 'note', 'voice'].map((type) => (
                <button
                  key={type}
                  data-testid={`filter-${type}`}
                  onClick={() => handleFilterChange(type)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 capitalize cursor-pointer",
                    activeFilter === type 
                      ? "bg-white text-primary shadow-sm" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/50"
                  )}
                >
                  {type}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative hidden sm:block">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search memories..."
                className="pl-9 w-[200px] bg-secondary/10 border-transparent focus:bg-white transition-all rounded-full"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button 
              variant="ghost" 
              size="sm" 
              className="font-serif italic text-muted-foreground hover:text-primary"
              onClick={() => setCurrentUser(currentUser === 'Alex' ? 'Sam' : 'Alex')}
            >
              {currentUser}'s View
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Filter Bar */}
      <div className="md:hidden overflow-x-auto py-3 px-4 flex gap-2 no-scrollbar bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-20 z-30 border-b border-border/40">
        {['all', 'photo', 'note', 'voice'].map((type) => (
          <button
            key={type}
            data-testid={`mobile-filter-${type}`}
            onClick={() => handleFilterChange(type)}
            className={cn(
              "px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all border cursor-pointer",
              activeFilter === type 
                ? "bg-primary text-white border-primary" 
                : "bg-white text-muted-foreground border-border"
            )}
          >
            {type.charAt(0).toUpperCase() + type.slice(1)}
          </button>
        ))}
      </div>

      {/* Main Content - Masonry Grid */}
      <main className="container mx-auto px-4 py-8">
        {filteredMemories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-24 h-24 bg-secondary/20 rounded-full flex items-center justify-center mb-6">
              <Heart className="w-10 h-10 text-secondary-foreground/40" />
            </div>
            <h3 className="font-serif text-2xl text-foreground mb-2">No memories found</h3>
            <p className="text-muted-foreground max-w-md">
              Start adding your special moments to create your digital scrapbook.
            </p>
            <Button 
              onClick={() => setIsAddModalOpen(true)}
              className="mt-6 bg-primary text-white rounded-full px-8"
            >
              Add First Memory
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {columns.map((col, colIndex) => (
              <div key={colIndex} className="flex flex-col gap-6">
                {col.map((memory) => (
                  <MemoryCard key={memory.id} memory={memory} onDelete={handleDeleteMemory} />
                ))}
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-8 right-8 z-50">
        <Button
          onClick={() => setIsAddModalOpen(true)}
          size="lg"
          className="h-16 w-16 rounded-full shadow-xl bg-primary hover:bg-primary/90 text-white transition-transform hover:scale-110 hover:rotate-90 duration-300"
        >
          <Plus className="w-8 h-8" />
        </Button>
      </div>

      <AddMemoryDialog 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onAdd={handleAddMemory} 
      />
    </div>
  );
}

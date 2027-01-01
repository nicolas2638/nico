"""Nico PDF Studio, local desktop companion for Windows."""
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, simpledialog, colorchooser
from pathlib import Path
from PIL import ImageTk
from pdf_engine import Editor, ranges


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title('Nico PDF Studio 0.1.0 TEST · Windows')
        self.geometry('1080x770'); self.minsize(780, 560)
        self.ed = Editor(); self.index = 0; self.zone = None; self.photo = None
        self.drag = None; self.rect = None; self.image_size = (0,0)
        self.status = tk.StringVar(value='Ouvre un PDF pour commencer. Traitement local uniquement.')
        self.configure(bg='#eef2f6')
        header=ttk.Frame(self,padding=12); header.pack(fill='x')
        ttk.Label(header,text='Nico PDF Studio',font=('Segoe UI',21,'bold')).pack(side='left')
        ttk.Label(header,text='WINDOWS · TEST 0.1.0',foreground='#516778').pack(side='right')
        bar=ttk.Frame(self,padding=(10,0,10,8)); bar.pack(fill='x')
        for label, fn in [('Ouvrir',self.open),('Ajouter / fusionner',self.add),('Enregistrer une copie',self.export),('Extraire',self.extract),('Scinder',self.split),('Copie image',self.flatten),('Annuler',self.undo)]:
            ttk.Button(bar,text=label,command=lambda f=fn:self.run(f)).pack(side='left',padx=2)
        work=ttk.Panedwindow(self,orient='horizontal'); work.pack(fill='both',expand=True,padx=12,pady=4)
        left=ttk.Frame(work,padding=7); work.add(left,weight=0)
        ttk.Label(left,text='Pages').pack(anchor='w')
        self.pages=tk.Listbox(left,width=20,exportselection=False); self.pages.pack(fill='both',expand=True,pady=8)
        self.pages.bind('<<ListboxSelect>>',self.select)
        for label, fn in [('Monter',lambda:self.move(-1)),('Descendre',lambda:self.move(1)),('Tourner à gauche',lambda:self.rotate(-90)),('Tourner à droite',lambda:self.rotate(90)),('Supprimer',self.delete)]:
            ttk.Button(left,text=label,command=lambda f=fn:self.run(f)).pack(fill='x',pady=2)
        center=ttk.Frame(work,padding=6); work.add(center,weight=1)
        self.canvas=tk.Canvas(center,bg='#cbd5e1',highlightthickness=0,cursor='crosshair'); self.canvas.pack(fill='both',expand=True)
        self.canvas.bind('<ButtonPress-1>',self.press); self.canvas.bind('<B1-Motion>',self.motion); self.canvas.bind('<ButtonRelease-1>',self.release)
        self.resize_id=None; self.canvas.bind('<Configure>',self.resize)
        edit=ttk.Frame(center,padding=(0,8,0,0)); edit.pack(fill='x')
        ttk.Label(edit,text='Trace une zone, puis choisis :').pack(side='left',padx=4)
        for label,kind in [('Texte','text'),('Zone colorée','color'),('Note','note'),('Remplacement visuel','cover')]:
            ttk.Button(edit,text=label,command=lambda k=kind:self.run(lambda:self.annotate(k))).pack(side='left',padx=2)
        ttk.Label(self,textvariable=self.status,padding=10,wraplength=1000).pack(fill='x')
        self.protocol('WM_DELETE_WINDOW',self.close)

    def run(self,fn):
        try: fn()
        except Exception as e: messagebox.showerror('Nico PDF Studio',str(e),parent=self)

    def require(self):
        if not self.ed.count: raise ValueError('Ouvre d’abord un PDF.')

    def open(self):
        paths=filedialog.askopenfilenames(filetypes=[('Documents PDF','*.pdf')])
        if not paths: return
        if self.ed.count and not messagebox.askyesno('Nouveau document','Fermer la copie en cours ? Exporte-la avant de continuer si nécessaire.'): return
        new=Editor(); new.add(paths); self.ed=new; self.index=0; self.refresh()

    def add(self):
        paths=filedialog.askopenfilenames(filetypes=[('Documents PDF','*.pdf')])
        if paths: self.ed.add(paths); self.refresh()

    def refresh(self):
        self.index=max(0,min(self.index,self.ed.count-1)); self.pages.delete(0,'end')
        for i in range(self.ed.count): self.pages.insert('end',f'Page {i+1}')
        if self.ed.count: self.pages.selection_set(self.index); self.pages.see(self.index)
        self.zone=None; self.render()

    def select(self,event):
        if self.pages.curselection(): self.index=self.pages.curselection()[0]; self.zone=None; self.run(self.render)

    def resize(self,event):
        if self.resize_id: self.after_cancel(self.resize_id)
        self.resize_id=self.after(180,lambda:(setattr(self,'resize_id',None),self.run(self.render)))

    def render(self):
        self.canvas.delete('all'); self.rect=None; self.zone=None
        if not self.ed.count: self.canvas.create_text(20,25,text='Aucun document ouvert',anchor='nw',fill='#475569'); return
        w=max(100,self.canvas.winfo_width()-24); h=max(100,self.canvas.winfo_height()-24)
        im=self.ed.preview(self.index,w,h); self.photo=ImageTk.PhotoImage(im); self.image_size=im.size
        self.offset=((self.canvas.winfo_width()-im.width)/2,(self.canvas.winfo_height()-im.height)/2)
        self.canvas.create_image(*self.offset,image=self.photo,anchor='nw'); self.status.set(f'Page {self.index+1} / {self.ed.count} · Les originaux ne sont jamais modifiés.')

    def point(self,e):
        w,h=self.image_size; ox,oy=self.offset
        return (max(0,min(1,(e.x-ox)/w)),max(0,min(1,(e.y-oy)/h)))

    def press(self,e):
        if not self.ed.count or not self.photo: return
        self.drag=self.point(e); self.zone=None
        if self.rect: self.canvas.delete(self.rect); self.rect=None

    def motion(self,e):
        if self.drag is None: return
        a,b=self.drag; c,d=self.point(e); ox,oy=self.offset; w,h=self.image_size
        if self.rect: self.canvas.delete(self.rect)
        self.rect=self.canvas.create_rectangle(ox+a*w,oy+b*h,ox+c*w,oy+d*h,outline='#007f8f',width=3,dash=(4,3))

    def release(self,e):
        if self.drag is None: return
        a,b=self.drag; c,d=self.point(e); self.drag=None
        if abs(a-c)>0.008 and abs(b-d)>0.008: self.zone=(min(a,c),min(b,d),max(a,c),max(b,d))

    def annotate(self,kind):
        self.require()
        if self.zone is None: raise ValueError('Trace d’abord un rectangle sur la page.')
        if kind=='cover' and not messagebox.askokcancel('Remplacement visuel','Le texte original reste extractible. Ne pas utiliser pour masquer des données confidentielles.'): return
        zone=self.zone; value=''; size=16; fg='#242424'; bg='#FFFFFF'
        if kind!='color':
            value=simpledialog.askstring('Texte','Texte à ajouter :',parent=self)
            if not value: return
        if kind in ('text','cover'):
            size=simpledialog.askinteger('Taille','Taille du texte (points)',initialvalue=16,minvalue=6,maxvalue=80,parent=self)
            if size is None: return
            fg=colorchooser.askcolor(color=fg,parent=self,title='Couleur du texte')[1] or fg
        if kind in ('color','cover'): bg=colorchooser.askcolor(color='#ffe082' if kind=='color' else bg,parent=self,title='Couleur de la zone')[1] or bg
        self.ed.overlay(self.index,zone,kind,value,fg,bg,size); self.render()

    def move(self,delta):
        self.require(); i=self.index+delta
        if 0<=i<self.ed.count: self.ed.move(self.index,i); self.index=i; self.refresh()
    def rotate(self,angle): self.require(); self.ed.rotate(self.index,angle); self.refresh()
    def delete(self):
        self.require()
        if messagebox.askyesno('Supprimer','Supprimer la page de la copie de travail ?'): self.ed.delete(self.index); self.refresh()
    def undo(self):
        self.require()
        if self.ed.undo(): self.refresh()

    def save(self,data=None,suggest='Nico-PDF-copie.pdf'):
        self.require(); p=filedialog.asksaveasfilename(defaultextension='.pdf',filetypes=[('Documents PDF','*.pdf')],initialfile=suggest)
        if p: self.ed.save(p,data); self.status.set(f'Copie enregistrée : {Path(p).name}'); return True
        return False
    def export(self): self.save()
    def extract(self):
        self.require(); spec=simpledialog.askstring('Extraire des pages',f'Pages sur {self.ed.count} (ex. 1-3, 5) :',parent=self)
        if spec: self.save(self.ed.bytes(ranges(spec,self.ed.count)),'Nico-PDF-extrait.pdf')
    def split(self):
        self.require()
        if self.ed.count<2: raise ValueError('Deux pages minimum.')
        p=simpledialog.askinteger('Scinder','Couper après la page :',minvalue=1,maxvalue=self.ed.count-1,parent=self)
        if p and self.save(self.ed.bytes(range(p)),'Nico-PDF-partie-1.pdf'):
            self.save(self.ed.bytes(range(p,self.ed.count)),'Nico-PDF-partie-2.pdf')
    def flatten(self):
        self.require()
        if messagebox.askyesno('Copie image','Les liens, formulaires, texte sélectionnable et signatures sont perdus. Continuer ?'):
            self.save(self.ed.flatten(),'Nico-PDF-image.pdf')
    def close(self):
        if not self.ed.count or messagebox.askyesno('Fermer','Quitter ? Pense à exporter tes modifications.'):
            self.destroy()


if __name__=='__main__':
    import sys
    if '--self-test' in sys.argv:
        from self_test import test
        test()
        # A windowed Windows build has no stdout; the runner verifies this marker.
        if '--result' in sys.argv:
            Path(sys.argv[sys.argv.index('--result')+1]).write_text('OK',encoding='utf-8')
    else: App().mainloop()

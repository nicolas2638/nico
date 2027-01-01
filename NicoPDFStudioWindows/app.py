"""Nico PDF Studio, local desktop companion for Windows."""
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, simpledialog, colorchooser
from pathlib import Path
from PIL import ImageTk, Image, ImageDraw
import pro_pdf as pro
from pdf_engine import Editor, ranges
from studio04_ui import Studio04UI
import studio04 as v4
from ai_ui import NicoAIWindow


class App(Studio04UI,tk.Tk):
    def __init__(self):
        super().__init__()
        self.title('Nico PDF Studio 0.5.0 TEST · Windows')
        self.geometry('1080x770'); self.minsize(780, 560)
        self.ed = Editor(); self.index = 0; self.zone = None; self.photo = None
        self.drag = None; self.rect = None; self.image_size = (0,0); self.zoom=1.0; self.found=[]; self.found_index=0
        self.status = tk.StringVar(value='Ouvre un PDF pour commencer. Traitement local uniquement.')
        self.configure(bg='#eef2f6')
        header=ttk.Frame(self,padding=12); header.pack(fill='x')
        ttk.Label(header,text='Nico PDF Studio',font=('Segoe UI',21,'bold')).pack(side='left')
        ttk.Label(header,text='WINDOWS · TEST 0.5.0',foreground='#516778').pack(side='right')
        bar=ttk.Frame(self,padding=(10,0,10,8)); bar.pack(fill='x')
        def menu(label,items):
            b=ttk.Menubutton(bar,text=label); b.pack(side='left',padx=3)
            m=tk.Menu(b,tearoff=False);b['menu']=m
            for name,fn in items:m.add_command(label=name,command=lambda f=fn:self.run(f))
        self.menu=menu
        menu('Fichier', [('Nouveau PDF vierge',self.new_document),('Ouvrir',self.open),('Ajouter / fusionner',self.add),('Enregistrer une copie',self.export),('Copie protégée',self.encrypt),('Copie compressée (sans perte)',self.compress),('Exporter le texte',self.export_text),('Exporter la page PNG',self.export_png),('Copie image',self.flatten)])
        menu('Pages', [('Insérer page vierge',self.blank),('Insérer image comme page',self.image_page),('Dupliquer la page',self.duplicate),('Rogner la sélection',self.crop),('Numéroter les pages',self.numbers),('Extraire',self.extract),('Scinder',self.split)])
        menu('Édition', [('Modifier le bloc natif',self.edit_native),('Ajouter un paragraphe',self.add_text),('Reconstruire la zone',self.reconstruct),('Effacer la zone (reconstruction)',self.erase),('Rechercher',self.find),('Occurrence suivante',self.find_next),('Remplacer partout (natif)',self.replace_all)])
        menu('Images / tableaux', [('Ajouter une image',self.add_image),('Remplacer une zone par image',self.replace_image),('Supprimer objet image natif',self.delete_image),('Insérer un tableau',lambda:self.table(False)),('Reconstruire un tableau',lambda:self.table(True))])
        menu('Outils', [('OCR page',self.ocr),('Caviarder définitivement',self.redact),('Signature manuscrite',self.signature),('Remplir formulaire texte',self.fill_form),('Créer un lien web',self.link)])
        bar2=ttk.Frame(self,padding=(10,0,10,8));bar2.pack(fill='x')
        bar=bar2
        self.install04(menu)
        ttk.Button(bar,text='Nico AI',command=lambda:self.run(self.open_ai)).pack(side='left',padx=4)
        for name,fn in [('Annuler',self.undo),('Rétablir',self.redo)]:ttk.Button(bar,text=name,command=lambda f=fn:self.run(f)).pack(side='left',padx=2)
        z=ttk.Combobox(bar,values=['100 %','150 %','200 %','300 %'],width=7,state='readonly');z.set('100 %');z.pack(side='right');z.bind('<<ComboboxSelected>>',lambda _:self.run(lambda:self.set_zoom(float(z.get().split()[0])/100)))
        self.bind('<Control-z>',lambda _:self.run(self.undo));self.bind('<Control-y>',lambda _:self.run(self.redo));self.bind('<Control-f>',lambda _:self.run(self.find));self.bind('<Control-i>',lambda _:self.run(self.open_ai))
        work=ttk.Panedwindow(self,orient='horizontal'); work.pack(fill='both',expand=True,padx=12,pady=4)
        left=ttk.Frame(work,padding=7); work.add(left,weight=0)
        ttk.Label(left,text='Pages').pack(anchor='w')
        self.pages=tk.Listbox(left,width=20,exportselection=False); self.pages.pack(fill='both',expand=True,pady=8)
        self.pages.bind('<<ListboxSelect>>',self.select)
        for label, fn in [('Monter',lambda:self.move(-1)),('Descendre',lambda:self.move(1)),('Tourner à gauche',lambda:self.rotate(-90)),('Tourner à droite',lambda:self.rotate(90)),('Supprimer',self.delete)]:
            ttk.Button(left,text=label,command=lambda f=fn:self.run(f)).pack(fill='x',pady=2)
        center=ttk.Frame(work,padding=6); work.add(center,weight=1)
        viewport=ttk.Frame(center);viewport.pack(fill='both',expand=True);viewport.columnconfigure(0,weight=1);viewport.rowconfigure(0,weight=1)
        self.canvas=tk.Canvas(viewport,bg='#cbd5e1',highlightthickness=0,cursor='crosshair'); self.canvas.grid(row=0,column=0,sticky='nsew')
        sy=ttk.Scrollbar(viewport,orient='vertical',command=self.canvas.yview);sy.grid(row=0,column=1,sticky='ns');sx=ttk.Scrollbar(viewport,orient='horizontal',command=self.canvas.xview);sx.grid(row=1,column=0,sticky='ew');self.canvas.configure(yscrollcommand=sy.set,xscrollcommand=sx.set)
        self.canvas.bind('<ButtonPress-1>',self.press); self.canvas.bind('<B1-Motion>',self.motion); self.canvas.bind('<ButtonRelease-1>',self.release)
        self.resize_id=None; self.canvas.bind('<Configure>',self.resize)
        edit=ttk.Frame(center,padding=(0,8,0,0)); edit.pack(fill='x')
        ttk.Label(edit,text='Clique ou trace une zone :').pack(side='left',padx=4)
        for label, fn in [('Modifier texte',self.edit_native),('Paragraphe',self.add_text),('Image',self.add_image),('Tableau',lambda:self.table(False)),('OCR',self.ocr),('Caviardage',self.redact)]:
            ttk.Button(edit,text=label,command=lambda f=fn:self.run(f)).pack(side='left',padx=2)
        tools=ttk.Frame(center,padding=(0,5,0,0));tools.pack(fill='x')
        for label,kind in [('Texte simple','text'),('Surligner','color'),('Note','note'),('Masquer visuellement','cover')]:
            ttk.Button(tools,text=label,command=lambda k=kind:self.run(lambda:self.annotate(k))).pack(side='left',padx=2)
        ttk.Label(self,textvariable=self.status,padding=10,wraplength=1000).pack(fill='x')
        self.protocol('WM_DELETE_WINDOW',self.close)

    def open_ai(self):
        NicoAIWindow(self)

    def run(self,fn):
        try: fn()
        except Exception as e: messagebox.showerror('Nico PDF Studio',str(e),parent=self)

    def require(self):
        if not self.ed.count: raise ValueError('Ouvre d’abord un PDF.')

    def open(self):
        paths=filedialog.askopenfilenames(filetypes=[('Documents PDF','*.pdf')])
        if not paths: return
        if self.ed.count and not messagebox.askyesno('Nouveau document','Fermer la copie en cours ? Exporte-la avant de continuer si nécessaire.'): return
        new=Editor(); new.add(paths,self.password); self.ed=new; self.index=0; self.refresh()

    def add(self):
        paths=filedialog.askopenfilenames(filetypes=[('Documents PDF','*.pdf')])
        if paths: self.ed.add(paths,self.password); self.refresh()

    def password(self,name):
        return simpledialog.askstring('PDF protégé',f'Mot de passe autorisé pour {name} :',show='*',parent=self)

    def selected_zone(self):
        self.require()
        if not self.zone: raise ValueError('Trace d’abord un rectangle sur la page.')
        return self.zone

    def text_dialog(self,title,initial='',native=False):
        dialog=tk.Toplevel(self);dialog.title(title);dialog.geometry('550x400');dialog.transient(self);dialog.grab_set();dialog.columnconfigure(1,weight=1);dialog.rowconfigure(0,weight=1)
        field=tk.Text(dialog,wrap='word',height=6);field.grid(row=0,column=0,columnspan=3,sticky='nsew',padx=12,pady=8);field.insert('1.0',initial)
        font=tk.StringVar(value='Originale' if native else 'Helvetica');size=tk.StringVar(value='' if native else '12');dx=tk.StringVar(value='0');dy=tk.StringVar(value='0');col=[self.pipette_color if self.pipette_color else (None if native else '#202020')];result=[]
        ttk.Label(dialog,text='Police').grid(row=1,column=0,sticky='w',padx=12);ttk.Combobox(dialog,textvariable=font,state='readonly',values=(('Originale',)+pro.FONTS) if native else pro.FONTS).grid(row=1,column=1,sticky='ew')
        ttk.Label(dialog,text='Taille pt (vide = originale)').grid(row=2,column=0,sticky='w',padx=12);ttk.Entry(dialog,textvariable=size,width=8).grid(row=2,column=1,sticky='w')
        if native:
            ttk.Label(dialog,text='Déplacement X / Y (pt)').grid(row=3,column=0,sticky='w',padx=12);ttk.Entry(dialog,textvariable=dx,width=7).grid(row=3,column=1,sticky='w');ttk.Entry(dialog,textvariable=dy,width=7).grid(row=3,column=2,sticky='w')
        ttk.Button(dialog,text='Couleur',command=lambda:col.__setitem__(0,colorchooser.askcolor(color=col[0] or '#202020',parent=dialog)[1] or col[0])).grid(row=4,column=0,pady=8)
        def apply():
            try:
                value=field.get('1.0','end-1c');sz=float(size.get()) if size.get().strip() else None
                if not native and not value.strip():raise ValueError('Saisis un texte.')
                f=None if font.get()=='Originale' else font.get()
                if f and sz is None:raise ValueError('Indique une taille pour cette police.')
                if sz is not None and not 4<=sz<=100:raise ValueError('Taille : 4 à 100 pt.')
                if native and not value and not messagebox.askyesno('Supprimer','Supprimer le bloc entier ?',parent=dialog):return
                result.append((value,f,sz,col[0],float(dx.get()),float(dy.get())));dialog.destroy()
            except Exception as e:messagebox.showerror('Texte',str(e),parent=dialog)
        ttk.Button(dialog,text='Appliquer',command=apply).grid(row=5,column=1,pady=10,sticky='e');ttk.Button(dialog,text='Annuler',command=dialog.destroy).grid(row=5,column=2,padx=12)
        self.wait_window(dialog);return result[0] if result else None

    def edit_native(self):
        zone=self.selected_zone();old=self.ed.text_at(self.index,zone);name,size,col,_=v4.font_info(self.ed.bytes(),self.index,zone);result=self.text_dialog(f'Modifier · {name} · {size:.1f} pt · {col}',old,True)
        if result:self.ed.edit_object(self.index,zone,*result);self.render()

    def add_text(self):
        zone=self.selected_zone();r=self.text_dialog('Ajouter un paragraphe')
        if r:self.ed.stamp(self.index,zone,'text',r[0],r[1],r[2],r[3]);self.render()

    def reconstruct(self):
        zone=self.selected_zone()
        if not messagebox.askokcancel('Reconstruire la zone','Seule cette page devient une image avec le nouveau texte sélectionnable. Le texte source, liens et formulaires de cette page peuvent être perdus; les autres pages restent des PDF.'):return
        r=self.text_dialog('Remplacer une zone / paragraphe')
        if r:self.ed.rebuild_region(self.index,zone,'text',r[0],r[1],r[2],r[3]);self.render()

    def erase(self):
        zone=self.selected_zone()
        if messagebox.askyesno('Effacer','Recréer cette page et effacer la zone ? Les autres pages restent inchangées. Ce n’est pas le caviardage du document entier.'):self.ed.rebuild_region(self.index,zone,'erase');self.render()

    def find(self):
        self.require();q=simpledialog.askstring('Rechercher','Texte exact (respect de la casse) :',parent=self)
        if not q:return
        self.found=self.ed.find(q);self.found_index=0
        if not self.found:messagebox.showinfo('Recherche','Aucune occurrence textuelle. Essaie OCR si le document est scanné.');return
        self.index=self.found[0][0];self.refresh();self.status.set(f'{sum(n for _,n in self.found)} résultat(s) sur {len(self.found)} page(s) · Occurrence suivante dans Édition.')

    def find_next(self):
        if not self.found:return self.find()
        self.found_index=(self.found_index+1)%len(self.found);self.index=self.found[self.found_index][0];self.refresh()

    def replace_all(self):
        self.require();q=simpledialog.askstring('Remplacer partout','Texte exact à remplacer dans les objets natifs :',parent=self)
        if not q:return
        repl=simpledialog.askstring('Remplacer par','Nouveau texte (vide = supprimer) :',parent=self)
        if repl is None:return
        if messagebox.askyesno('Remplacer les occurrences','Les occurrences dans des objets texte compatibles seront modifiées. Les mots divisés entre objets ne sont pas remplacés automatiquement. Continuer ?'):
            changed,skipped=self.ed.replace_all(q,repl);self.refresh();messagebox.showinfo('Remplacement',f'{changed} occurrence(s) modifiée(s), {skipped} incompatible(s). Vérifie les résultats restants.')

    def choose_image(self):
        filename=filedialog.askopenfilename(filetypes=[('Images PNG/JPEG/WebP','*.png *.jpg *.jpeg *.webp')]);return pro.read_image(filename) if filename else None
    def add_image(self):
        zone=self.selected_zone();img=self.choose_image()
        if img is not None:self.ed.stamp(self.index,zone,'image',img);self.render()
    def replace_image(self):
        zone=self.selected_zone();img=self.choose_image()
        if img is not None and messagebox.askyesno('Remplacer image','Reconstruction de la page actuelle, sans modifier les autres pages. Continuer ?'):self.ed.rebuild_region(self.index,zone,'image',img);self.render()
    def delete_image(self):
        zone=self.selected_zone()
        if messagebox.askyesno('Supprimer image','Supprimer un objet image natif sélectionné ?'):self.ed.remove_image(self.index,zone);self.render()
    def table(self,rebuild,initial=None):
        zone=self.selected_zone();d=tk.Toplevel(self);d.title('Tableau · séparateur point-virgule');d.geometry('560x330');d.transient(self);d.grab_set()
        ttk.Label(d,text='Une ligne par rangée, cellules séparées par ;').pack(pady=5);t=tk.Text(d,height=10);t.pack(fill='both',expand=True,padx=10);t.insert('1.0',initial or 'Colonne A;Colonne B\nValeur 1;Valeur 2');result=[]
        def apply():
            try:result.append(pro.parse_table(t.get('1.0','end-1c')));d.destroy()
            except Exception as e:messagebox.showerror('Tableau',str(e),parent=d)
        ttk.Button(d,text='Appliquer',command=apply).pack(pady=8);self.wait_window(d)
        if not result:return
        size=simpledialog.askinteger('Taille','Taille du tableau (pt)',initialvalue=10,minvalue=4,maxvalue=40,parent=self)
        if not size:return
        if rebuild:
            if not messagebox.askyesno('Remplacer le tableau','La page actuelle sera reconstruite; les autres seront préservées.'):return
            self.ed.rebuild_region(self.index,zone,'table',result[0],size=size)
        else:self.ed.stamp(self.index,zone,'table',result[0],size=size)
        self.render()
    def signature(self):
        zone=self.selected_zone();d=tk.Toplevel(self);d.title('Signature manuscrite (pas de certificat numérique)');d.transient(self);d.grab_set();pad=tk.Canvas(d,width=560,height=200,bg='white');pad.pack();img=Image.new('RGBA',(1120,400),(255,255,255,0));draw=ImageDraw.Draw(img);point=[None];result=[]
        def start(e):point[0]=(e.x,e.y)
        def move(e):
            if point[0]:
                x,y=point[0];pad.create_line(x,y,e.x,e.y,fill='#143b76',width=3,capstyle='round');draw.line((x*2,y*2,e.x*2,e.y*2),fill=(20,59,118,255),width=6);point[0]=(e.x,e.y)
        def clear():pad.delete('all');draw.rectangle((0,0,1120,400),fill=(255,255,255,0))
        def apply():
            bounds=img.getbbox()
            if bounds:result.append(img.crop(bounds));d.destroy()
        pad.bind('<Button-1>',start);pad.bind('<B1-Motion>',move);bar=ttk.Frame(d);bar.pack(fill='x');ttk.Button(bar,text='Effacer',command=clear).pack(side='left');ttk.Button(bar,text='Insérer ma signature',command=apply).pack(side='right');self.wait_window(d)
        if result:self.ed.stamp(self.index,zone,'image',result[0]);self.render()
    def link(self):
        zone=self.selected_zone();url=simpledialog.askstring('Lien','Adresse http(s) :',parent=self)
        if url:self.ed.stamp(self.index,zone,'link',url);self.render()
    def fill_form(self):
        self.require();fields=self.ed.form_fields()
        if not fields:raise ValueError('Aucun champ texte AcroForm détecté.')
        d=tk.Toplevel(self);d.title('Champs de formulaire texte');d.transient(self);d.grab_set();name=tk.StringVar(value=fields[0][0]);value=tk.StringVar(value=fields[0][1]);names=ttk.Combobox(d,textvariable=name,values=[n for n,_ in fields],state='readonly',width=45);names.pack(padx=12,pady=10);names.bind('<<ComboboxSelected>>',lambda _:value.set(dict(fields)[name.get()]));ttk.Entry(d,textvariable=value,width=50).pack(padx=12,pady=10)
        def apply():
            try:self.ed.fill_form(name.get(),value.get());d.destroy();self.render()
            except Exception as e:messagebox.showerror('Formulaire',str(e),parent=d)
        ttk.Button(d,text='Remplir',command=apply).pack(pady=8);self.wait_window(d)

    def redact(self):
        zone=self.selected_zone()
        if messagebox.askyesno('Caviardage irréversible','La zone noire sera intégrée aux pixels d’une NOUVELLE copie sans texte caché, liens, métadonnées source ni historique. Les autres pages seront aussi rasterisées (max. 40). Vérifie que la zone couvre tout ce qui doit disparaître. Annulation impossible. Les instantanés locaux antérieurs de la fonction Historique restent présents : efface-les si nécessaire. Continuer ?'):
            self.ed.redact(self.index,zone); self.render(); self.status.set('Caviardage appliqué. Examine la copie puis enregistre-la; l’original reste intact.')

    def ocr(self):
        self.require()
        if not messagebox.askokcancel('OCR local','La page actuelle sera reconstruite en image avec une couche de texte recherchable. Les liens, formulaires et annotations interactives de cette page seront perdus. Vérifie les mots reconnus.'):return
        lang=simpledialog.askstring('Langue OCR','fra+eng, fra ou eng :',initialvalue='fra+eng',parent=self)
        if not lang:return
        self.status.set('Reconnaissance locale en cours…'); self.update_idletasks()
        words=self.ed.recognize(self.index,lang); self.render()
        popup=tk.Toplevel(self); popup.title('Résultat OCR · à vérifier'); popup.geometry('620x440')
        t=tk.Text(popup,wrap='word'); t.pack(fill='both',expand=True); t.insert('1.0',words)

    def encrypt(self):
        self.require(); a=simpledialog.askstring('Protéger la copie','Nouveau mot de passe (8 caractères minimum) :',show='*',parent=self)
        if a is None:return
        b=simpledialog.askstring('Confirmer','Répète le mot de passe :',show='*',parent=self)
        if a!=b:raise ValueError('Les mots de passe diffèrent.')
        self.save(self.ed.encrypted_bytes(a),'Nico-PDF-protege.pdf')

    def new_document(self):
        if self.ed.count and not messagebox.askyesno('Nouveau','Fermer la copie actuelle ?'):return
        self.ed=Editor();self.ed.new_blank();self.index=0;self.refresh()
    def blank(self):self.ed.new_blank(index=self.index+1 if self.ed.count else 0);self.index=min(self.index+1,self.ed.count-1);self.refresh()
    def duplicate(self):self.require();self.ed.duplicate(self.index);self.index+=1;self.refresh()
    def image_page(self):
        img=self.choose_image()
        if img is not None:self.ed.image_page(img,self.index+1 if self.ed.count else 0);self.index=min(self.index+1,self.ed.count-1);self.refresh()
    def crop(self):
        zone=self.selected_zone()
        if messagebox.askyesno('Rogner','Les données hors zone peuvent rester dans le PDF. Pour les données confidentielles utilise Caviardage.'):self.ed.crop(self.index,zone);self.refresh()
    def numbers(self):self.require();self.ed.numbers();self.refresh()
    def compress(self):self.require();self.save(self.ed.compressed(),'Nico-PDF-compresse.pdf')
    def export_text(self):
        self.require();p=filedialog.asksaveasfilename(defaultextension='.txt',filetypes=[('Texte UTF-8','*.txt')],initialfile='Nico-PDF-texte.txt')
        if p:
            with open(p,'x',encoding='utf-8') as f:f.write(self.ed.text_export())
    def export_png(self):
        self.require();p=filedialog.asksaveasfilename(defaultextension='.png',filetypes=[('Image PNG','*.png')],initialfile=f'page-{self.index+1}.png')
        if p:
            with open(p,'xb') as f:self.ed.preview(self.index,2400,2400).save(f,format='PNG')
    def set_zoom(self,n):self.zoom=n;self.render()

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
        im=self.ed.preview(self.index,w*self.zoom,h*self.zoom); self.photo=ImageTk.PhotoImage(im); self.image_size=im.size
        self.offset=(max(8,(self.canvas.winfo_width()-im.width)/2),max(8,(self.canvas.winfo_height()-im.height)/2));self.canvas.configure(scrollregion=(0,0,max(self.canvas.winfo_width(),im.width+16),max(self.canvas.winfo_height(),im.height+16)))
        self.canvas.create_image(*self.offset,image=self.photo,anchor='nw'); self.status.set(f'Page {self.index+1} / {self.ed.count} · Les originaux ne sont jamais modifiés.')

    def point(self,e):
        w,h=self.image_size; ox,oy=self.offset
        return (max(0,min(1,(self.canvas.canvasx(e.x)-ox)/w)),max(0,min(1,(self.canvas.canvasy(e.y)-oy)/h)))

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
        if abs(a-c)>0.004 and abs(b-d)>0.004: self.zone=(min(a,c),min(b,d),max(a,c),max(b,d))
        else:self.zone=(max(0,a-.004),max(0,b-.004),min(1,a+.004),min(1,b+.004))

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

    def redo(self):
        if self.ed.redo(): self.refresh()

    def save(self,data=None,suggest='Nico-PDF-copie.pdf'):
        self.require(); p=filedialog.asksaveasfilename(defaultextension='.pdf',filetypes=[('Documents PDF','*.pdf')],initialfile=suggest)
        if p: self.ed.save(p,data); self.status.set(f'Copie enregistrée : {Path(p).name}'); return True
        return False
    def export(self):
        if messagebox.askokcancel("Exporter une copie", "La copie standard ne sera pas protégée par mot de passe. Pour la chiffrer, utilise Copie protégée."):
            self.save()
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
    elif '--ai-ui-test' in sys.argv:
        app=App();app.ed.new_blank();app.refresh();window=NicoAIWindow(app);window.set_command('Numérote les pages');app.update();window.prepare()
        assert window.actions and window.actions[0].kind=='numbers'
        window.close();app.destroy()
        if '--result' in sys.argv:Path(sys.argv[sys.argv.index('--result')+1]).write_text('OK',encoding='utf-8')
    else:
        app=App()
        if len(sys.argv)>1 and Path(sys.argv[1]).suffix.lower()=='.pdf' and Path(sys.argv[1]).is_file():
            app.run(lambda:(app.ed.add([sys.argv[1]],app.password),app.refresh()))
        app.mainloop()

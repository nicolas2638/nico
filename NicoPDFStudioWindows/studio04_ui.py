"""Nico PDF Studio 0.4 optional tools, connected to the existing editor UI."""
from __future__ import annotations
import hashlib, io, os
from pathlib import Path
import tkinter as tk
from tkinter import ttk, filedialog, messagebox, simpledialog, colorchooser
from pypdf import PdfReader, PdfWriter
from PIL import ImageTk
from pdf_engine import Editor
import studio04 as x

class Studio04UI:
    def install04(self, menu):
        self.recovery=x.Recovery();self.autosave=False;self.last_snapshot=None;self.pipette_color=None;self.dark=False
        menu('Conversion',[
            ('Importer DOCX / XLSX / PPTX',self.import_office),
            ('PDF → Word (.docx)',lambda:self.export_office('docx')),
            ('PDF → Excel (.xlsx)',lambda:self.export_office('xlsx')),
            ('PDF → PowerPoint (.pptx)',lambda:self.export_office('pptx')),
            ('Page → JPEG',self.export_jpeg),('Compression avec qualité',self.quality_compress),
            ('Scanner une photo',self.scan_photo),('OCR de toutes les pages',self.ocr_all)])
        menu('Avancé',[
            ('Police et couleur d’origine',self.font_info04),('Pipette de couleur',self.pick_color),
            ('Déplacer / redimensionner une image',self.move_image),('Détecter et modifier un tableau',self.detect_table),
            ('Arrière-plan de page',self.change_background),('Comparer deux PDF',self.compare04),
            ('Supprimer métadonnées',self.clean_metadata),('Signer par certificat PFX/P12',self.sign04),
            ('Compresser plusieurs PDF',self.batch_compress)])
        menu('Assistant',[
            ('Résumé local (extraits)',lambda:self.local_assistant('resume')),
            ('Questions sur le document (extraits)',lambda:self.local_assistant('answer')),
            ('Informations importantes (extraits)',lambda:self.local_assistant('extract')),
            ('Corriger le bloc sélectionné',self.correct04),
            ('Ollama local (IA / traduction)',self.ai04)])
        menu('Préférences',[
            ('Activer / désactiver sauvegarde locale',self.toggle_recovery),
            ('Historique / corbeille',self.recovery04),('Mode clair / sombre',self.toggle_dark)])
        self.after(30000,self.autosave_tick)

    def save_bytes04(self,data,ext,title):
        p=filedialog.asksaveasfilename(defaultextension='.'+ext,filetypes=[(ext.upper(),'*.'+ext)],initialfile=title+'.'+ext,parent=self)
        if p:
            with open(p,'xb') as f:f.write(data)
            self.status.set('Copie enregistrée : '+Path(p).name)

    def read_pdf04(self,path):
        tmp=Editor();tmp.add([path],self.password);return tmp.bytes()

    def show_text04(self,title,value):
        d=tk.Toplevel(self);d.title(title);d.geometry('700x500');d.transient(self)
        t=tk.Text(d,wrap='word');t.pack(fill='both',expand=True,padx=10,pady=10);t.insert('1.0',value)
        b=ttk.Frame(d);b.pack(fill='x',padx=10,pady=5)
        ttk.Button(b,text='Exporter le texte',command=lambda:self.run(lambda:self.save_bytes04(t.get('1.0','end-1c').encode(),'txt','Nico-PDF-resultat'))).pack(side='left')
        ttk.Button(b,text='Fermer',command=d.destroy).pack(side='right')

    def font_info04(self):
        z=self.selected_zone();name,size,col,bounds=x.font_info(self.ed.bytes(),self.index,z)
        messagebox.showinfo('Police détectée',f'{name}\n{size:.2f} pt · {col}\nPosition : {bounds}',parent=self)
    def pick_color(self):
        z=self.selected_zone();im=self.ed.preview(self.index,1600,1600).convert('RGB');px=min(im.width-1,int((z[0]+z[2])/2*im.width));py=min(im.height-1,int((z[1]+z[3])/2*im.height))
        self.pipette_color='#%02x%02x%02x'%im.getpixel((px,py));self.status.set('Couleur mémorisée : '+self.pipette_color)
        messagebox.showinfo('Pipette',self.pipette_color+' sera proposée dans le prochain éditeur de texte.')
    def move_image(self):
        z=self.selected_zone();dx=simpledialog.askfloat('Position','Déplacement horizontal en points',initialvalue=0,parent=self)
        if dx is None:return
        dy=simpledialog.askfloat('Position','Déplacement vertical en points',initialvalue=0,parent=self)
        if dy is None:return
        s=simpledialog.askfloat('Échelle','1 = taille actuelle, 0.5 = moitié',initialvalue=1,minvalue=.1,maxvalue=6,parent=self)
        if s is not None:self.ed._replace(x.transform_image(self.ed.bytes(),self.index,z,dx,dy,s));self.render()
    def detect_table(self):
        z=self.selected_zone();initial=x.table_csv(self.ed.bytes(),self.index,z)
        if messagebox.askyesno('Détection approximative','Les cellules sont déduites des positions du texte. Vérifie-les avant de reconstruire la zone (le reste de cette page devient une image).',parent=self):
            self.table(True,initial)
    def change_background(self):
        self.require();c=colorchooser.askcolor(parent=self,title='Couleur d’arrière-plan derrière le contenu')[1]
        if c:self.ed._replace(x.background(self.ed.bytes(),self.index,c));self.render();self.status.set('Fond ajouté sous le contenu. Un fond blanc opaque existant peut le masquer.')
    def quality_compress(self):
        self.require();q=simpledialog.askstring('Compression','lossless (texte conservé), high, standard ou small (pages converties en images)',initialvalue='lossless',parent=self)
        if q:
            if q!='lossless' and not messagebox.askyesno('Copie image','Les textes sélectionnables, liens et formulaires seront perdus dans la copie. Continuer ?'):return
            self.save(x.compressed(self.ed.bytes(),q),'Nico-PDF-compresse.pdf')
    def export_jpeg(self):
        self.require();self.save_bytes04(x.jpeg(self.ed.bytes(),self.index),'jpg',f'page-{self.index+1}')
    def import_office(self):
        p=filedialog.askopenfilename(filetypes=[('Office','*.docx *.xlsx *.pptx')]); 
        if not p:return
        if not messagebox.askyesno('Conversion Office','Conversion locale des textes et tableaux simples. L’apparence exacte, les images, animations et graphiques complexes peuvent manquer. Ouvrir une nouvelle copie de travail ?'):return
        data=x.office_import(p);new=Editor();new.writer=PdfWriter(clone_from=io.BytesIO(data));new.sources.add(Path(p).resolve());self.ed=new;self.index=0;self.refresh()
    def export_office(self,kind):
        self.require()
        msg='Le texte est exporté avec une mise en page simplifiée (OCR préalable pour les scans).' if kind!='pptx' else 'Une image par page dans PowerPoint : fidèle visuellement, texte non éditable.'
        if messagebox.askyesno('Export Office',msg+' Continuer ?'):self.save_bytes04(x.office_export(self.ed.bytes(),kind),kind,'Nico-PDF-export')
    def scan_photo(self):
        im=self.choose_image()
        if im is None:return
        processed=x.scan_photo(im,auto=True,shadow=True);d=tk.Toplevel(self);d.title('Scanner : contour estimé, ombres atténuées');d.transient(self)
        thumb=processed.copy();thumb.thumbnail((550,650));photo=ImageTk.PhotoImage(thumb);lab=ttk.Label(d,image=photo);lab.image=photo;lab.pack()
        def add():
            self.ed.image_page(processed,self.index+1 if self.ed.count else 0);self.index=min(self.index+1,self.ed.count-1);d.destroy();self.refresh()
        ttk.Button(d,text='Insérer le scan',command=lambda:self.run(add)).pack(pady=5)
        ttk.Button(d,text='Annuler',command=d.destroy).pack()
    def ocr_all(self):
        self.require()
        if not messagebox.askyesno('OCR groupé','Les pages sans texte seront reconstruites en images recherchables. 40 pages maximum, cela peut durer plusieurs minutes.'):return
        lang=simpledialog.askstring('Langue','fra+eng, fra ou eng',initialvalue='fra+eng',parent=self)
        if lang:
            def progress(i,n):self.status.set(f'OCR {i}/{n}');self.update_idletasks()
            data,n,report=x.ocr_all(self.ed.bytes(),lang,progress)
            if n:self.ed._replace(data);self.refresh()
            self.show_text04(f'OCR : {n} pages reconnues',report or 'Toutes les pages possèdent déjà du texte.')
    def compare04(self):
        self.require();p=filedialog.askopenfilename(filetypes=[('PDF','*.pdf')])
        if p:self.show_text04('Comparaison visuelle et textuelle',x.compare(self.ed.bytes(),self.read_pdf04(p)))
    def clean_metadata(self):
        self.require()
        if messagebox.askyesno('Métadonnées','Supprimer les métadonnées document/page de la copie. Ne supprime pas les données visibles ni toutes les pièces jointes.'):self.ed._replace(x.metadata_clean(self.ed.bytes()));self.refresh()
    def sign04(self):
        self.require();p=filedialog.askopenfilename(filetypes=[('Certificat PKCS#12','*.p12 *.pfx')])
        if not p:return
        password=simpledialog.askstring('Certificat','Mot de passe du certificat (local, non mémorisé)',show='*',parent=self)
        if password is None:return
        if messagebox.askyesno('Signature cryptographique','Signer une NOUVELLE copie avec ton propre certificat. La confiance dépend du certificat et du lecteur; toute modification ultérieure invalide la signature.'):
            self.save(x.certificate_sign(self.ed.bytes(),p,password),'Nico-PDF-signe.pdf')
    def batch_compress(self):
        files=filedialog.askopenfilenames(filetypes=[('PDF','*.pdf')]); 
        if not files:return
        dst=filedialog.askdirectory(title='Dossier de sortie (aucun fichier écrasé)')
        if not dst:return
        reports=[]
        for p in files[:30]:
            try:
                output=Path(dst)/(Path(p).stem+'-compresse.pdf')
                data=x.compressed(self.read_pdf04(p))
                with output.open('xb') as f:f.write(data)
                reports.append(output.name+' : OK')
            except Exception as e:reports.append(Path(p).name+' : '+str(e))
            self.status.set(reports[-1]);self.update_idletasks()
        self.show_text04('Compression de lots', '\n'.join(reports))
    def local_assistant(self,kind):
        self.require();q=''
        if kind=='answer':
            q=simpledialog.askstring('Question','Question ou mots-clés',parent=self)
            if not q:return
        self.show_text04('Passages locaux (non génératifs)',x.extractive(self.ed.text_export(),q,8 if kind=='extract' else 5))
    def ai04(self):
        self.require();d=tk.Toplevel(self);d.title('Ollama local · aucun service externe');d.transient(self);d.grab_set()
        ttk.Label(d,text='Ollama doit tourner sur ce PC. Jusqu’à 30 000 caractères transmis au modèle local.').pack(padx=10,pady=8)
        model=tk.StringVar(value='qwen3:8b');task=tk.StringVar(value='translate');query=tk.StringVar(value='Traduis en français')
        for label,var in [('Modèle local',model),('Consigne',query)]:
            ttk.Label(d,text=label).pack(anchor='w',padx=8);ttk.Entry(d,textvariable=var,width=60).pack(padx=8,pady=4)
        ttk.Combobox(d,textvariable=task,values=['translate','resume','answer','correct','extract'],state='readonly').pack(pady=5)
        def apply():
            vals=(task.get(),model.get(),query.get());d.destroy();self.status.set('Ollama local travaille…');self.update_idletasks()
            self.show_text04('Résultat du modèle local (vérifie les réponses)',x.ollama(self.ed.text_export(),*vals))
        ttk.Button(d,text='Lancer localement',command=lambda:self.run(apply)).pack(pady=8)
    def correct04(self):
        z=self.selected_zone();old=self.ed.text_at(self.index,z)
        lang=simpledialog.askstring('Dictionnaire local','fr ou en',initialvalue='fr',parent=self)
        if lang not in ('fr','en'):return
        fixes=x.spell(old,lang)
        import re
        fixed=re.sub(r'[^\W\d_]+',lambda m:fixes.get(m.group(0).lower(),m.group(0)).capitalize() if m.group(0).istitle() and m.group(0).lower() in fixes else fixes.get(m.group(0),m.group(0)),old)
        if fixed==old:messagebox.showinfo('Orthographe','Aucune correction proposée.');return
        result=self.text_dialog('Proposition locale à vérifier',fixed,True)
        if result:self.ed.edit_object(self.index,z,*result);self.render()
    def toggle_recovery(self):
        if self.autosave:self.autosave=False;self.status.set('Sauvegarde automatique désactivée. Les copies déjà créées restent dans Historique.');return
        if messagebox.askyesno('Sauvegarde locale','Enregistrer automatiquement jusqu’à cinq instantanés PDF non chiffrés sur ce PC, toutes les 30 secondes si modifiés ? Active seulement sur un appareil privé.'):
            self.autosave=True;self.last_snapshot=None;self.status.set('Sauvegarde automatique activée.')
    def autosave_tick(self):
        try:
            if self.autosave and self.ed.count and not getattr(self,"nico_ai_busy",False):
                data=self.ed.bytes();h=hashlib.sha256(data).digest()
                if h!=self.last_snapshot:self.recovery.save(data);self.last_snapshot=h
        except Exception as e:self.status.set('Sauvegarde locale impossible : '+str(e))
        finally:self.after(30000,self.autosave_tick)
    def recovery04(self):
        d=tk.Toplevel(self);d.title('Instantanés locaux et corbeille');d.geometry('650x450')
        listing=tk.Listbox(d);listing.pack(fill='both',expand=True,padx=8,pady=8)
        entries=[]
        def update():
            listing.delete(0,'end');entries.clear()
            for trash in (False,True):
                for p in self.recovery.list(trash):entries.append((p,trash));listing.insert('end',('Corbeille · ' if trash else 'Historique · ')+p.name)
        def selected():
            if not listing.curselection():raise ValueError('Sélectionne un instantané.')
            return entries[listing.curselection()[0]]
        def open_copy():
            p,_=selected()
            if messagebox.askyesno('Récupération','Fermer le document courant et ouvrir une copie de cet instantané ?'):
                self.ed=Editor();self.ed.add([p],self.password);self.index=0;self.refresh();d.destroy()
        def change():
            p,trash=selected()
            if trash:self.recovery.restore(p)
            else:self.recovery.delete(p)
            update()
        def clear():
            if messagebox.askyesno('Effacer les sauvegardes','Effacer définitivement TOUS les instantanés et leur corbeille (pas les originaux) ?'):
                self.recovery.clear();update()
        ttk.Button(d,text='Ouvrir',command=lambda:self.run(open_copy)).pack(side='left',padx=8,pady=5)
        ttk.Button(d,text='Mettre à la corbeille / restaurer',command=lambda:self.run(change)).pack(side='left',padx=8)
        ttk.Button(d,text='Tout effacer',command=lambda:self.run(clear)).pack(side='right',padx=8);update()
    def toggle_dark(self):
        self.dark=not self.dark;style=ttk.Style(self);style.theme_use('clam')
        bg,fg=('#20252d','#e9eef6') if self.dark else ('#eef2f6','#263242')
        style.configure('.',background=bg,foreground=fg,fieldbackground=bg);style.map('TButton',background=[('active','#596b83')]);self.configure(bg=bg);self.canvas.configure(bg='#111827' if self.dark else '#cbd5e1');self.pages.configure(bg=bg,fg=fg)

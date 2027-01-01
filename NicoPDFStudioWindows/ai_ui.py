"""Small local command console for Nico PDF Studio."""
import queue
import threading
import tkinter as tk
from tkinter import ttk,messagebox
import nico_ai as ai

EXAMPLES=[
    'Remplace "ABC123" par "ABC124" sur la page 1',
    'Remplace ce chiffre par 250',
    'Change la couleur et la taille du texte en rouge 18 pt',
    'Tourne la page 2 à gauche puis numérote les pages',
    'Corrige toutes les fautes d’orthographe',
    'OCR toutes les pages puis compresse le PDF',
    'Traduis le document en anglais',
    'Supprime cette image',
    'Exporte Word',
    'Résume le document',
]
class NicoAIWindow:
    def __init__(self,app):
        self.app=app;self.editor=app.ed;self.index=app.index;self.zone=app.zone;self.d=tk.Toplevel(app);self.d.title("Nico AI Lite · assistant PDF local");self.d.geometry("760x640");self.d.minsize(580,450);self.d.transient(app);self.d.grab_set()
        self.command=tk.Text(self.d,height=5,wrap="word");self.actions=None;self.command_snapshot="";self.fixes=None;self.running=False;self.jobs=queue.Queue()
        top=ttk.Frame(self.d,padding=10);top.pack(fill="x")
        ttk.Label(top,text="Que veux-tu faire dans ton PDF ?",font=("Segoe UI",15,"bold")).pack(anchor="w")
        ttk.Label(top,text="Le moteur intégré interprète les commandes en français, sans modèle ni connexion. Les actions attendent ta validation.",wraplength=700).pack(anchor="w",pady=4)
        context=f"Page {self.index+1} · {'zone sélectionnée' if self.zone else 'aucune zone sélectionnée'}" if self.editor.count else "Aucun PDF ouvert"
        ttk.Label(top,text=context,foreground="#1b6472").pack(anchor="w")
        examples=ttk.Combobox(self.d,values=EXAMPLES,state="readonly");examples.set("Exemples de commandes");examples.pack(fill="x",padx=10,pady=4)
        examples.bind("<<ComboboxSelected>>",lambda _:self.set_command(examples.get()))
        self.command.pack(fill="x",padx=10,pady=8)
        row=ttk.Frame(self.d);row.pack(fill="x",padx=10)
        self.preview_button=ttk.Button(row,text="Comprendre la commande",command=self.prepare);self.preview_button.pack(side="left")
        ttk.Label(row,text="Modèle local facultatif :").pack(side="left",padx=(12,3))
        self.model=tk.StringVar(value="qwen3:8b");ttk.Entry(row,textvariable=self.model,width=15).pack(side="left")
        self.model_button=ttk.Button(row,text="Ollama",command=self.prepare_model);self.model_button.pack(side="left",padx=4)
        ttk.Label(self.d,text="Plan à vérifier / résultat").pack(anchor="w",padx=10,pady=(8,0))
        self.result=tk.Text(self.d,height=10,wrap="word",state="disabled");self.result.pack(fill="both",expand=True,padx=10,pady=5)
        foot=ttk.Frame(self.d);foot.pack(fill="x",padx=10,pady=10)
        self.status=tk.StringVar(value="Aucune modification effectuée.");ttk.Label(foot,textvariable=self.status,wraplength=400).pack(side="left")
        self.execute_button=ttk.Button(foot,text="Exécuter le plan",state="disabled",command=self.execute);self.execute_button.pack(side="right",padx=4)
        self.close_button=ttk.Button(foot,text="Fermer",command=self.close);self.close_button.pack(side="right",padx=4)
        self.d.protocol("WM_DELETE_WINDOW",self.close)
        self.command.bind("<<Modified>>",self.invalidate)
        self.command.focus_set()
    def set_command(self,value):
        self.command.delete("1.0","end");self.command.insert("1.0",value);self.invalidate()
    def invalidate(self,event=None):
        changed=self.command.edit_modified()
        if event is not None and not changed:return
        if changed:self.command.edit_modified(False)
        if not self.running:
            self.actions=None;self.execute_button.configure(state="disabled")
    def current(self):return self.command.get("1.0","end-1c").strip()
    def display(self,value):
        self.result.configure(state="normal");self.result.delete("1.0","end");self.result.insert("1.0",value);self.result.configure(state="disabled")
    def set_running(self,active):
        self.running=active;self.app.nico_ai_busy=active
        state="disabled" if active else "normal"
        self.preview_button.configure(state=state);self.model_button.configure(state=state);self.close_button.configure(state=state)
        self.command.configure(state=state)
        self.execute_button.configure(state="disabled" if active or not self.actions else "normal")
    def error(self,e):
        self.actions=None;self.display(str(e));self.status.set("Aucune modification appliquée.");self.execute_button.configure(state="disabled")
    def preview(self,actions,text):
        self.actions=actions;self.command_snapshot=text;self.fixes=None
        lines=[f"{i+1}. {a.label}" for i,a in enumerate(actions)]
        try:
            if any(a.kind=="spell_all" for a in actions):
                if not self.editor.count:raise ai.PlanError("Ouvre d’abord un PDF.")
                lang=next(a.args["language"] for a in actions if a.kind=="spell_all")
                self.fixes=ai.spell_proposals(self.editor.bytes(),lang)
                lines.append("\nPropositions du dictionnaire (noms propres à vérifier) :")
                lines.extend(f"• {a} → {b}" for a,b in self.fixes.items())
                if not self.fixes:lines.append("Aucune correction détectée.")
            if any(a.kind=="spell_selection" for a in actions):
                if not self.zone:raise ai.PlanError("Sélectionne le bloc de texte avant d'ouvrir Nico AI.")
                old=self.editor.text_at(self.index,self.zone)
                lang=next(a.args["language"] for a in actions if a.kind=="spell_selection")
                new,_=ai._spell_word(old,lang)
                lines.append(f"\nAvant : {old}\nProposition : {new}")
            if any(a.kind=="erase_zone" for a in actions):
                lines.append("\nATTENTION : la zone est effacée par reconstruction de la page. Pas un caviardage sécurisé.")
            if any(a.kind=="compress" and a.args["quality"]!="lossless" for a in actions):
                lines.append("\nATTENTION : la copie compressée sera une image; texte et interactivité perdus.")
            if any(a.kind=="ocr" for a in actions):
                lines.append("\nOCR : seules les pages sans texte sont reconstruites; les liens/formulaires de ces pages peuvent être perdus.")
            self.display("\n".join(lines)+"\n\nLa copie de travail est modifiée seulement après validation. Les fichiers d’origine ne sont jamais écrasés.")
            self.status.set("Plan prêt. Vérifie les actions.");self.execute_button.configure(state="normal")
        except Exception as e:self.error(e)
    def prepare(self):
        try:self.preview(ai.plan(self.current()),self.current())
        except Exception as e:self.error(e)
    def prepare_model(self):
        text=self.current();model=self.model.get()
        if not text:self.error(ai.PlanError("Écris une commande."));return
        if not messagebox.askyesno("Ollama local","Envoyer uniquement ta commande au modèle déjà installé sur ce PC (127.0.0.1) ? Aucun contenu PDF ne sera envoyé pour comprendre la commande.",parent=self.d):return
        self.actions=None;self.set_running(True);self.status.set("Le modèle local reformule…")
        self.start(lambda:ai.rephrase(text,model),lambda a:self.preview(a,text))
    def start(self,work,done):
        def runner():
            try:self.jobs.put(("done",work()))
            except Exception as e:self.jobs.put(("error",e))
        threading.Thread(target=runner,daemon=True).start()
        def poll():
            try:
                while True:
                    k,v=self.jobs.get_nowait()
                    if k=="progress":self.status.set(v)
                    elif k=="done":
                        self.set_running(False);done(v);return
                    elif k=="error":
                        self.set_running(False);self.error(v);return
            except queue.Empty:pass
            self.d.after(120,poll)
        self.d.after(120,poll)
    def execute(self):
        if not self.actions or self.current()!=self.command_snapshot or self.app.ed is not self.editor:self.error(ai.PlanError("Le document ou la commande a changé. Prépare à nouveau le plan."));return
        actions=list(self.actions);fixes=self.fixes
        if not messagebox.askyesno("Exécuter Nico AI","Exécuter les actions listées sur la copie de travail ? Les modifications seront regroupées en une annulation.",parent=self.d):return
        if len(actions)==1 and actions[0].kind in ai.ROUTE:
            a=actions[0];k=a.kind
            if k=="translate":
                if not self.editor.count:self.error(ai.PlanError("Ouvre d’abord un PDF."));return
                if not messagebox.askyesno("Traduction locale","Traduire le texte avec le modèle Ollama installé sur ce PC ? Le résultat est une nouvelle copie PDF de texte, pas la mise en page originale. Aucun modèle cloud n’est admis.",parent=self.d):return
                data=self.editor.bytes();model=self.model.get();self.set_running(True)
                self.start(lambda:ai.translate_pdf(data,a.args["language"],model,lambda s:self.jobs.put(("progress",s))),lambda b:self.finish(ai.Result(report=["Traduction générée. Vérifie le résultat."],exports=[("Nico-AI-traduction","pdf",b)],index=self.index)))
                return
            self.close()
            routes={"undo":self.app.undo,"redo":self.app.redo,"save":self.app.export,"scan":self.app.scan_photo,"image":self.app.add_image,"table":lambda:self.app.table(False),"sign":self.app.sign04 if a.args.get("certificate") else self.app.signature}
            self.app.run(routes[k]);return
        self.set_running(True);self.status.set("Exécution locale…")
        self.start(lambda:ai.execute(self.editor,actions,self.index,self.zone,fixes=fixes,progress=lambda s:self.jobs.put(("progress",s))),self.finish)
    def finish(self,result):
        self.actions=None;self.execute_button.configure(state="disabled");self.display("\n".join(result.report));self.status.set("Terminé. Vérifie le PDF et les résultats.")
        if result.changed:
            self.app.index=result.index;self.app.refresh();self.index=self.app.index;self.zone=None
        for name,ext,data in result.exports:
            try:self.app.save_bytes04(data,ext,name)
            except Exception as e:messagebox.showerror("Export",str(e),parent=self.d)
    def close(self):
        if self.running:return
        self.app.nico_ai_busy=False;self.d.destroy()

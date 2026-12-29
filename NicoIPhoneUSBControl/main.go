package main

import (
 "archive/zip"
 "bytes"
 _ "embed"
 "fmt"
 "io"
 "os"
 "os/exec"
 "os/signal"
 "path/filepath"
 "strings"
)
//go:embed runtime.zip
var runtimeZip []byte

func extract(dir string) error {
 zr, err := zip.NewReader(bytes.NewReader(runtimeZip), int64(len(runtimeZip)))
 if err != nil { return err }
 for _, f := range zr.File {
  if strings.Contains(f.Name, "\\") || f.Mode()&os.ModeSymlink != 0 {return fmt.Errorf("archive invalide")}
  dest:=filepath.Join(dir,filepath.FromSlash(f.Name))
  rel,err:=filepath.Rel(dir,dest)
  if err!=nil || rel==".." || strings.HasPrefix(rel,".."+string(os.PathSeparator)) || filepath.IsAbs(rel) {return fmt.Errorf("chemin invalide")}
  if f.FileInfo().IsDir() {if err=os.MkdirAll(dest,0700); err!=nil{return err};continue}
  if err=os.MkdirAll(filepath.Dir(dest),0700);err!=nil{return err}
  src,err:=f.Open();if err!=nil{return err}
  out,err:=os.OpenFile(dest,os.O_CREATE|os.O_EXCL|os.O_WRONLY,0600)
  if err!=nil{src.Close();return err}
  _,err=io.Copy(out,src); cerr:=out.Close();src.Close()
  if err!=nil{return err};if cerr!=nil{return cerr}
 }
 return nil
}
func run() error {
 test:=len(os.Args)==2 && os.Args[1]=="--self-test"
 if len(os.Args)>1 && !test{return fmt.Errorf("argument non reconnu")}
 dir,err:=os.MkdirTemp("","NicoUSBControl-");if err!=nil{return err}
 defer os.RemoveAll(dir)
 if !test {fmt.Println("Nico iPhone USB Control : ouverture du moteur local...")}
 if err=extract(dir);err!=nil{return err}
 args:=[]string{filepath.Join(dir,"backend.py")}
 if test{args=append(args,"--self-test")}
 cmd:=exec.Command(filepath.Join(dir,"python.exe"),args...)
 cmd.Dir=dir; cmd.Stdin=os.Stdin;cmd.Stdout=os.Stdout;cmd.Stderr=os.Stderr
 // The child receives the same console Ctrl+C. Keep the parent alive for cleanup.
 signals:=make(chan os.Signal,1);signal.Notify(signals,os.Interrupt);defer signal.Stop(signals)
 return cmd.Run()
}
func main(){
 if err:=run();err!=nil{
  fmt.Fprintln(os.Stderr,"Arrêt :",err)
  if len(os.Args)==1 {fmt.Print("Appuie sur Entrée pour fermer.");fmt.Scanln()}
  os.Exit(1)
 }
}

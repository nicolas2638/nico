import Foundation
import UIKit
import PDFKit

@MainActor enum SelfTest05 {
    enum Failure:Error{case check(String)}
    static func check(_ ok:Bool,_ s:String)throws{if !ok{throw Failure.check(s)}}
    static func run()throws{
        let plan=try AIPlanner05.plan("Remplace «a puis b» par «c» puis tourne la page 1 à gauche")
        try check(plan.count==2 && plan[0]["old"]=="a puis b" && plan[1]["angle"]=="-90","quoted phrase / chained command")
        let scope=try AIPlanner05.plan("Remplace «123» par «250» sur la page 2")
        try check(scope.first?["target"]=="2","explicit page target")
        do{_ = try AIPlanner05.plan("commande complètement inconnue");throw Failure.check("invalid command accepted")}catch is AI05Error{}
        let data=Native04.fixture(),store=StudioStore()
        try store.accept(ImportBatch(files:[data],names:["AI fixture"]))
        guard let doc=store.document,let page=doc.page(at:0),let match=doc.findString("3",withOptions:[]).first else{throw Failure.check("selected glyph")}
        let selection=PageSelection(index:0,rect:match.bounds(for:page),text:"3")
        let revision=store.revision,actions=try AIPlanner05.plan("Remplace ce chiffre par 250")
        try check(store.revision==revision && store.document?.string?.contains("ABC123")==true,"preview does not mutate")
        let first=try AIExecutor05.execute(store,actions:actions,index:0,selection:selection,region:nil,allowReconstruction:false)
        try check(first.changed && store.document?.string?.contains("ABC12250")==true && store.document?.string?.contains("KEEP TEXT")==true,"native selected digit")
        store.undoLastMark()
        try check(store.document?.string?.contains("ABC123")==true,"single undo")
        let secondStore=StudioStore();try secondStore.accept(ImportBatch(files:[data],names:["compound"]))
        let multi=try AIPlanner05.plan("Remplace «123» par «777» puis numérote les pages")
        let result=try AIExecutor05.execute(secondStore,actions:multi,index:0,selection:nil,region:nil,allowReconstruction:false)
        try check(result.changed && secondStore.document?.string?.contains("ABC777")==true && secondStore.document?.page(at:0)?.annotations.isEmpty==false,"compound transaction")
        secondStore.undoLastMark()
        try check(secondStore.document?.string?.contains("ABC123")==true && secondStore.document?.page(at:0)?.annotations.isEmpty==true,"one checkpoint for compound operation")
        let third=StudioStore();try third.accept(ImportBatch(files:[data],names:["rollback"]))
        let before=third.revision
        do {
            _ = try AIExecutor05.execute(third,actions:try AIPlanner05.plan("Remplace «123» par «111» puis tourne la page 99 à gauche"),index:0,selection:nil,region:nil,allowReconstruction:false)
            throw Failure.check("invalid range accepted")
        }catch is StudioFailure{}
        try check(third.revision==before && third.document?.string?.contains("ABC123")==true,"late failure rollback")
        let exported=try AIExecutor05.execute(third,actions:try AIPlanner05.plan("Recherche «KEEP» puis exporte en Word"),index:0,selection:nil,region:nil,allowReconstruction:false)
        try check(exported.exports.count==1 && exported.exports[0].ext=="docx" && !exported.changed && exported.report.first?.contains("1 occurrence")==true,"search and export")
        try check(PDFDocument(data:data)?.string?.contains("ABC123")==true,"input remains untouched")
    }
}

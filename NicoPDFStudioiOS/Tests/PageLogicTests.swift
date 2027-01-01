import CoreGraphics
import Foundation
@main struct Tests {
    static func main() {
        var passed=0
        func check(_ condition:@autoclosure()->Bool,_ name:String) {
            guard condition()else{fatalError("FAILED: \(name)")}
            passed+=1;print("PASS: \(name)")
        }
        check(PageLogic.parse("1-3, 5,7-9",count:10)==[0,1,2,4,6,7,8],"ordered ranges")
        check(PageLogic.parse("5, 1, 3",count:5)==[4,0,2],"explicit sequence order")
        check(PageLogic.parse("1,1",count:5)==nil,"duplicate page")
        check(PageLogic.parse("1-3,2",count:5)==nil,"overlapping ranges")
        check(PageLogic.parse("0,1",count:5)==nil,"reject zero")
        check(PageLogic.parse("1-6",count:5)==nil,"out of range")
        check(PageLogic.parse("4-2",count:5)==nil,"descending range")
        check(PageLogic.parse("1,,2",count:5)==nil,"empty token")
        check(PageLogic.parse("  ",count:5)==nil,"blank input")
        check(PageLogic.parse("100000000000000000000000",count:5)==nil,"overflow")
        check(PageLogic.move(["A","B","C","D"],from:0,to:3)==["B","C","D","A"],"move down")
        check(PageLogic.move(["A","B","C","D"],from:3,to:0)==["D","A","B","C"],"move up")
        check(PageLogic.move([1],from:0,to:1)==nil,"invalid move")
        let pair=PageLogic.split(count:4,after:2)
        check(pair?.0 == [0,1] && pair?.1 == [2,3],"split in two")
        check(PageLogic.split(count:4,after:4)==nil,"reject empty part")
        let box=CGRect(x:10,y:20,width:200,height:400)
        let region=PageLogic.cropRect(CGRect(x:0.1,y:0.2,width:0.3,height:0.25),box:box)
        check(abs((region?.minX ?? 0)-30)<0.001 && abs((region?.minY ?? 0)-240)<0.001 && abs((region?.height ?? 0)-100)<0.001,"top-left to PDF bottom-left")
        check(PageLogic.cropRect(CGRect(x:0,y:0,width:1,height:1),box:box)==box,"whole crop bounds")
        check(PageLogic.cropRect(CGRect(x:0.9,y:0.2,width:0.3,height:0.2),box:box)==nil,"reject overflow")
        check(PageLogic.cropRect(CGRect(x:0,y:0,width:0,height:1),box:box)==nil,"reject zero area")
        check(PageLogic.clamp(CGRect(x:-10,y:-10,width:60,height:60),box:box)==CGRect(x:10,y:20,width:40,height:30),"clamp intersection")
        check(PageLogic.clamp(CGRect(x:-100,y:-100,width:5,height:5),box:box)==nil,"reject outside")
        print("\(passed) PageLogic tests passed")
    }
}

// Cleans old cut-out pictures: removes white studio leftovers between legs, under arms and round the hair.
//   clean [--fill] outDir in.webp...
// --fill also closes holes that the first cut-out left in white clothes.
import CoreImage
import Foundation
import Vision
let fill = CommandLine.arguments.contains("--fill")
let a = CommandLine.arguments.dropFirst().filter { $0 != "--fill" }
let outDir = URL(fileURLWithPath: a[0])
let ctx = CIContext()
let srgb = CGColorSpace(name: CGColorSpace.sRGB)!
func pixels(_ i: CIImage, _ w: Int, _ h: Int) -> [UInt8] {
    var b = [UInt8](repeating: 0, count: w * h * 4)
    ctx.render(i, toBitmap: &b, rowBytes: w * 4, bounds: CGRect(x: 0, y: 0, width: w, height: h), format: .RGBA8, colorSpace: srgb)
    return b
}
for path in a.dropFirst() {
    autoreleasepool {
        let url = URL(fileURLWithPath: path)
        guard let img = CIImage(contentsOf: url) else { print("unreadable", path); return }
        let w = Int(img.extent.width), h = Int(img.extent.height)
        let white = CIImage(color: CIColor(red: 1, green: 1, blue: 1)).cropped(to: img.extent)
        // a coloured backdrop would tint the edges, so the person is found on white, enlarged
        let big = img.composited(over: white).applyingFilter("CILanczosScaleTransform", parameters: ["inputScale": 2, "inputAspectRatio": 1])
        guard let cg = ctx.createCGImage(big, from: CGRect(x: 0, y: 0, width: w * 2, height: h * 2)) else { print("render", path); return }
        let handler = VNImageRequestHandler(cgImage: cg)
        let req = VNGenerateForegroundInstanceMaskRequest()
        guard (try? handler.perform([req])) != nil, let res = req.results?.first,
              let mb = try? res.generateScaledMaskForImage(forInstances: res.allInstances, from: handler) else { print("nobody", path); return }
        
        let small = CIImage(cvPixelBuffer: mb).applyingFilter("CILanczosScaleTransform", parameters: ["inputScale": 0.5, "inputAspectRatio": 1])
        let m = pixels(small, w, h)
        var p = pixels(img.composited(over: white), w, h)
        var old = pixels(img, w, h)
        let n = w * h
        if fill {
            func bright(_ i: Int) -> Bool { min(p[i*4], p[i*4+1], p[i*4+2]) > 165 }
            var hole = [Bool](repeating: false, count: n)
            for i in 0..<n where old[i*4+3] < 200 && m[i*4] > 150 { hole[i] = true }
            // peel inwards: every hole pixel takes the mean of the cloth next to it
            for _ in 0..<200 {
                var next = [(Int, [UInt8])]()
                for i in 0..<n where hole[i] {
                    let x = i % w, y = i / w
                    var sum = [0, 0, 0], c = 0
                    for dy in -2...2 { for dx in -2...2 {
                        let X = x + dx, Y = y + dy
                        if X < 0 || Y < 0 || X >= w || Y >= h { continue }
                        let j = Y * w + X
                        if hole[j] || old[j*4+3] < 200 || !bright(j) { continue }
                        for k in 0..<3 { sum[k] += Int(p[j*4+k]) }
                        c += 1
                    } }
                    if c > 2 { next.append((i, sum.map { UInt8($0 / c) })) }
                }
                if next.isEmpty { break }
                for (i, v) in next { for k in 0..<3 { p[i*4+k] = v[k] }; p[i*4+3] = 255; old[i*4+3] = 255; hole[i] = false }
            }
        }
        // white-ish, colourless pixel = studio backdrop or its floor shadow
        func paper(_ i: Int, _ lo: Int, _ sat: Int) -> Bool {
            let r = Int(p[i*4]), g = Int(p[i*4+1]), b = Int(p[i*4+2])
            return min(r, g, b) >= lo && max(r, g, b) - min(r, g, b) <= sat
        }
        var gone = [Bool](repeating: false, count: n)
        var stack = [Int]()
        for i in 0..<n where old[i*4+3] < 20 || (paper(i, 244, 8) && m[i*4] < 110) { gone[i] = true; stack.append(i) }
        while let i = stack.popLast() {
            let x = i % w, y = i / w
            for (dx, dy) in [(1,0),(-1,0),(0,1),(0,-1)] {
                let X = x + dx, Y = y + dy
                if X < 0 || Y < 0 || X >= w || Y >= h { continue }
                let j = Y * w + X
                let floor = Y > h * 82 / 100
                if !gone[j] && m[j*4] < 128 && (floor ? paper(j, 95, 34) : paper(j, 150, 16)) { gone[j] = true; stack.append(j) }
            }
        }
        // small white pockets between curls, outside the face
        let faceReq = VNDetectFaceRectanglesRequest()
        try? handler.perform([faceReq])
        if let f = faceReq.results?.max(by: { $0.boundingBox.width < $1.boundingBox.width })?.boundingBox {
            let fw = Int(f.width * Double(w)), fx = Int(f.midX * Double(w)), fy0 = Int((1 - f.maxY) * Double(h)), fy1 = Int((1 - f.minY) * Double(h))
            var done = gone
            for s in 0..<n where !done[s] && paper(s, 225, 14) {
                var part = [s], k = 0, dark = 0, rim = 0
                done[s] = true
                while k < part.count {
                    let i = part[k]; k += 1
                    let x = i % w, y = i / w
                    for (dx, dy) in [(1,0),(-1,0),(0,1),(0,-1)] {
                        let X = x + dx, Y = y + dy
                        if X < 0 || Y < 0 || X >= w || Y >= h { continue }
                        let j = Y * w + X
                        if done[j] { if gone[j] { rim += 1; dark += 1 }; continue }
                        if paper(j, 225, 14) { done[j] = true; part.append(j) }
                        else {
                            rim += 1
                            // hair within 3 px: skip over the blended edge
                            let q = min(max(Y + dy * 2, 0), h - 1) * w + min(max(X + dx * 2, 0), w - 1)
                            if Int(p[q*4]) + Int(p[q*4+1]) + Int(p[q*4+2]) < 420 { dark += 1 }
                        }
                    }
                }
                let cx = part.reduce(0) { $0 + $1 % w } / part.count, cy = part.reduce(0) { $0 + $1 / w } / part.count
                let inFace = abs(cx - fx) < fw * 45 / 100 && cy > fy0 && cy < fy1 + fw / 4
                let nearHead = cy > fy0 - fw && cy < fy1 + fw * 2 && abs(cx - fx) < fw * 2
                if part.count >= 3 && part.count < 500 && nearHead && !inFace && dark * 10 > rim * 7 { for i in part { gone[i] = true } }
            }
        }
        // specks that are no longer attached to the person
        var seen = gone
        for s in 0..<n where !seen[s] {
            var part = [s], k = 0
            seen[s] = true
            while k < part.count {
                let i = part[k]; k += 1
                let x = i % w, y = i / w
                for (dx, dy) in [(1,0),(-1,0),(0,1),(0,-1)] {
                    let X = x + dx, Y = y + dy
                    if X < 0 || Y < 0 || X >= w || Y >= h || seen[Y*w+X] { continue }
                    seen[Y*w+X] = true; part.append(Y*w+X)
                }
            }
            // the next picture of the old sheet sometimes leaks in at the top edge
            let leak = part.count < n / 20 && part.contains { $0 < w * h / 16 }
            if part.count < 400 || leak { for i in part { gone[i] = true } }
        }
        var alpha = [Float](repeating: 0, count: n)
        for i in 0..<n { alpha[i] = gone[i] ? 0 : Float(old[i*4+3]) / 255 }
        // edge: estimate how much white is mixed in and take it out
        let src = p
        for y in 1..<(h-1) { for x in 1..<(w-1) {
            let i = y * w + x
            if gone[i] { continue }
            var near = false
            for dy in -2...2 { for dx in -2...2 {
                let X = x + dx, Y = y + dy
                if X >= 0 && Y >= 0 && X < w && Y < h && gone[Y*w+X] { near = true }
            } }
            if !near { continue }
            // inner colour: the darkest pixel within 3 px that is not backdrop
            var best = -1, lum = 1000
            for dy in -3...3 { for dx in -3...3 {
                let X = x + dx, Y = y + dy
                if X < 0 || Y < 0 || X >= w || Y >= h { continue }
                let j = Y * w + X
                if gone[j] { continue }
                let l = Int(src[j*4]) + Int(src[j*4+1]) + Int(src[j*4+2])
                if best < 0 || l < lum { best = j; lum = l }
            } }
            let me = Int(src[i*4]) + Int(src[i*4+1]) + Int(src[i*4+2])
            if best < 0 || lum > 690 { continue }
            let cover = Float(765 - me) / Float(765 - lum)
            alpha[i] = min(alpha[i], max(0, min(1, cover * 1.05)))
            if cover < 0.92 { for c in 0..<3 { p[i*4+c] = src[best*4+c] } }
        } }
        for i in 0..<n {
            let al = alpha[i]
            for c in 0..<3 { p[i*4+c] = UInt8(Float(p[i*4+c]) * al) }
            p[i*4+3] = UInt8(al * 255)
        }
        var cutHead = 0
        for i in 0..<(n / 3) where gone[i] && old[i*4+3] > 200 { cutHead += 1 }
        print(url.lastPathComponent, "head", cutHead)
        let data = Data(p)
        let out = CIImage(bitmapData: data, bytesPerRow: w * 4, size: CGSize(width: w, height: h), format: .RGBA8, colorSpace: srgb)
        guard let png = ctx.pngRepresentation(of: out, format: .RGBA8, colorSpace: srgb) else { print("encode", path); return }
        try? png.write(to: outDir.appendingPathComponent(url.deletingPathExtension().lastPathComponent + ".png"))
    }
}

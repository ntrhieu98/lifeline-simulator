// Removes the background of a picture with the macOS Vision framework (macOS 14+).
//   swift scripts/art/cutout.swift input.png output.png [like.webp]
// With `like`, the person is as tall and stands as high in the frame as the one in that picture.
import CoreImage
import Foundation
import Vision

let paths = CommandLine.arguments.dropFirst().map { URL(fileURLWithPath: $0) }
guard paths.count == 2 || paths.count == 3 else { fatalError("usage: cutout.swift input.png output.png [like.webp]") }

let handler = VNImageRequestHandler(url: paths[0])
let request = VNGenerateForegroundInstanceMaskRequest()
try handler.perform([request])
guard let result = request.results?.first else { fatalError("no person found in \(paths[0].lastPathComponent)") }
let mask = CIImage(cvPixelBuffer: try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler))
func trimmed(_ radius: Double) -> CIImage {
    mask.applyingFilter("CIMorphologyMinimum", parameters: [kCIInputRadiusKey: radius]).applyingGaussianBlur(sigma: 1)
}
guard let picture = CIImage(contentsOf: paths[0]) else { fatalError("cannot read \(paths[0].path)") }
let context = CIContext()
let sRGB = CGColorSpace(name: CGColorSpace.sRGB)!

func pixels(_ image: CIImage) -> [Float] {
    let w = Int(picture.extent.width), h = Int(picture.extent.height)
    var values = [Float](repeating: 0, count: w * h * 4)
    context.render(image, toBitmap: &values, rowBytes: w * 16, bounds: picture.extent, format: .RGBAf, colorSpace: sRGB)
    return values
}
func masked(_ by: CIImage) -> CIImage {
    picture.applyingFilter("CIBlendWithMask", parameters: [
        kCIInputBackgroundImageKey: CIImage.empty(), kCIInputMaskImageKey: by,
    ]).cropped(to: picture.extent)
}

// Vision's mask runs up to 5 px outside the person. Shaving 5 px off cuts away thin hair and scarf edges, so shave
// 1 px and, in the rest of that rim, take out the pale studio colour wherever the person beside it is darker.
var rim = pixels(masked(trimmed(1)))
let core = pixels(trimmed(5))
let person = pixels(masked(trimmed(6)).applyingGaussianBlur(sigma: 4))
let outside = mask.applyingFilter("CIMorphologyMaximum", parameters: [kCIInputRadiusKey: 3]).applyingFilter("CIColorInvert")
let studio = pixels(masked(outside).applyingGaussianBlur(sigma: 12))
func light(_ p: [Float], _ i: Int) -> Float { (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / p[i + 3] }
for i in stride(from: 0, to: rim.count, by: 4)
where rim[i + 3] > 0.01 && core[i] < 0.99 && person[i + 3] > 0.001 && studio[i + 3] > 0.001 {
    let back = light(studio, i), contrast = back - light(person, i)
    let sure = min(1, max(0, (contrast - 0.1) / 0.15)) * (1 - core[i])
    guard sure > 0 else { continue }
    // brighter than the studio is no studio either: white stripes, soles and collars
    let darker = (back - light(rim, i)) / contrast, brighter = (light(rim, i) - back - 0.03) / 0.07
    let share = min(1, max(0, darker, brighter))
    let keep = 1 - sure * (1 - share), alpha = rim[i + 3]
    for c in 0..<3 {
        rim[i + c] = max(0, rim[i + c] - (1 - keep) * alpha * studio[i + c] / studio[i + 3])
    }
    rim[i + 3] = alpha * keep
    for c in 0..<3 { rim[i + c] = min(rim[i + c], rim[i + 3]) }
}
var cut = CIImage(
    bitmapData: rim.withUnsafeBytes { Data($0) }, bytesPerRow: Int(picture.extent.width) * 16,
    size: picture.extent.size, format: .RGBAf, colorSpace: sRGB)

/// First and last row and column that show a person, from the top left, as parts of the picture.
func box(_ image: CIImage) -> CGRect {
    let w = Int(image.extent.width), h = Int(image.extent.height)
    var pixels = [UInt8](repeating: 0, count: w * h * 4)
    context.render(image, toBitmap: &pixels, rowBytes: w * 4, bounds: image.extent, format: .RGBA8, colorSpace: nil)
    var x0 = w, x1 = 0, y0 = h, y1 = 0
    for y in 0..<h { for x in 0..<w where pixels[(y * w + x) * 4 + 3] > 128 {
        x0 = min(x0, x); x1 = max(x1, x + 1); y0 = min(y0, y); y1 = max(y1, y + 1)
    } }
    guard x1 > x0 else { fatalError("empty picture") }
    let (W, H) = (Double(w), Double(h))
    return CGRect(x: Double(x0) / W, y: Double(y0) / H, width: Double(x1 - x0) / W, height: Double(y1 - y0) / H)
}

if paths.count == 3 {
    guard let like = CIImage(contentsOf: paths[2]) else { fatalError("cannot read \(paths[2].path)") }
    let old = box(like), new = box(cut), w = picture.extent.width, h = picture.extent.height
    let scale = min(old.height / new.height, 0.98 / new.width)
    let place = CGAffineTransform(translationX: -new.midX * w, y: -(1 - new.maxY) * h)
        .concatenating(CGAffineTransform(scaleX: scale, y: scale))
        .concatenating(CGAffineTransform(translationX: w / 2, y: (1 - old.maxY) * h))
    cut = cut.transformed(by: place, highQualityDownsample: true)
        .composited(over: CIImage(color: .clear).cropped(to: picture.extent)).cropped(to: picture.extent)
}
try context.writePNGRepresentation(
    of: cut, to: paths[1], format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)

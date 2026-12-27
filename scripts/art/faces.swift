// Prints where the face is in each picture, as parts of its width and height.
//   swift scripts/art/faces.swift picture.png...
import Foundation
import Vision
import ImageIO
for path in CommandLine.arguments.dropFirst() {
  let r = VNDetectFaceRectanglesRequest()
  try VNImageRequestHandler(url: URL(fileURLWithPath: path)).perform([r])
  let name = (path as NSString).lastPathComponent
  for f in r.results ?? [] { let b = f.boundingBox
    print(name, r.results!.count, String(format: "[%.3f, %.3f, %.3f, %.3f]", b.minX, 1-b.maxY, b.maxX, 1-b.minY)) }
  if (r.results ?? []).isEmpty { print(name, "NO FACE") }
}

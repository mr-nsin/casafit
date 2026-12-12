// Read body joints from a video with Apple's Vision framework (on this Mac, nothing uploaded).
//
//   swift pose_from_video.swift squat.mov pose.json
//
// Output: { fps, frames: [ { <joint>: [x, y, confidence] } ] }, pixels with y pointing down.
import AVFoundation
import Vision

let outputFPS = 30.0
let joints: [(String, VNHumanBodyPoseObservation.JointName)] = [
  ("nose", .nose), ("neck", .neck),
  ("rightShoulder", .rightShoulder), ("rightElbow", .rightElbow), ("rightWrist", .rightWrist),
  ("rightHip", .rightHip), ("rightKnee", .rightKnee), ("rightAnkle", .rightAnkle),
  ("leftShoulder", .leftShoulder), ("leftElbow", .leftElbow), ("leftWrist", .leftWrist),
  ("leftHip", .leftHip), ("leftKnee", .leftKnee), ("leftAnkle", .leftAnkle),
]

func fail(_ message: String) -> Never {
  FileHandle.standardError.write(Data((message + "\n").utf8))
  exit(1)
}

let args = CommandLine.arguments
guard args.count == 3 else { fail("usage: swift pose_from_video.swift <video> <pose.json>") }

let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let seconds = CMTimeGetSeconds(try await asset.load(.duration))
let generator = AVAssetImageGenerator(asset: asset)
generator.appliesPreferredTrackTransform = true  // phone videos are stored rotated
generator.requestedTimeToleranceBefore = .zero
generator.requestedTimeToleranceAfter = .zero

var frames: [[String: [Double]]] = []
var detected = 0
for index in 0..<Int(seconds * outputFPS) {
  let time = CMTime(seconds: Double(index) / outputFPS, preferredTimescale: 600)
  let image = try await generator.image(at: time).image
  let request = VNDetectHumanBodyPoseRequest()
  try VNImageRequestHandler(cgImage: image).perform([request])
  var frame: [String: [Double]] = [:]
  if let body = request.results?.first {
    for (name, joint) in joints {
      let point = try body.recognizedPoint(joint)
      guard point.confidence > 0 else { continue }
      frame[name] = [
        Double(point.location.x) * Double(image.width),
        (1 - Double(point.location.y)) * Double(image.height),
        Double(point.confidence),
      ]
    }
    detected += 1
  }
  frames.append(frame)
}
guard detected > 0 else { fail("no person found in \(args[1])") }

let data = try JSONSerialization.data(withJSONObject: ["fps": outputFPS, "frames": frames])
try data.write(to: URL(fileURLWithPath: args[2]))
print("\(detected)/\(frames.count) frames with a person")

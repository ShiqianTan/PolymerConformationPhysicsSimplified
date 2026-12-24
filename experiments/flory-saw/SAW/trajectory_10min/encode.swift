import Foundation
import AVFoundation
import CoreVideo
let w=Int(CommandLine.arguments[1])!, h=Int(CommandLine.arguments[2])!, fps=Int32(CommandLine.arguments[3])!
let out = URL(fileURLWithPath:CommandLine.arguments[4])
let writer=try AVAssetWriter(outputURL:out,fileType:.mp4)
let input=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:w,AVVideoHeightKey:h,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:5200000,AVVideoMaxKeyFrameIntervalKey:40]])
let attrs:[String:Any]=[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:w,kCVPixelBufferHeightKey as String:h]
let pipe=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:input,sourcePixelBufferAttributes:attrs)
writer.add(input)
guard writer.startWriting() else {print(writer.error as Any);exit(1)}
writer.startSession(atSourceTime:.zero)
var count:Int64=0
let stdin=FileHandle.standardInput
while true {
 let bytes=stdin.readData(ofLength:w*h*4)
 if bytes.isEmpty {break}
 if bytes.count != w*h*4 {exit(2)}
 while !input.isReadyForMoreMediaData {
  if writer.status == .failed {print(writer.error as Any);exit(3)}
  usleep(2000)
 }
 autoreleasepool {
 var p:CVPixelBuffer?
 CVPixelBufferPoolCreatePixelBuffer(nil,pipe.pixelBufferPool!,&p)
 let frame=p!
 CVPixelBufferLockBaseAddress(frame,[])
 let stride=CVPixelBufferGetBytesPerRow(frame)
 bytes.withUnsafeBytes{buf in
   for y in 0..<h {memcpy(CVPixelBufferGetBaseAddress(frame)!.advanced(by:y*stride),buf.baseAddress!.advanced(by:y*w*4),w*4)}
 }
 CVPixelBufferUnlockBaseAddress(frame,[])
 if !pipe.append(frame,withPresentationTime:CMTime(value:count,timescale:fps)){print(writer.error as Any);exit(4)}
 }
 count += 1
}
input.markAsFinished()
let sem=DispatchSemaphore(value:0)
writer.finishWriting {sem.signal()}
sem.wait()
print(writer.status.rawValue,count,writer.error as Any)
if writer.status != .completed {exit(5)}

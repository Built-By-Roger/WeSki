"""Writes the watch's film again with 30 even frames a second. The simulator stores it with long gaps, and ffmpeg alone then
shows pictures up to half a minute too early: here each picture gets its own time from the file.
Usage: python3 even.py <watch.mov> <out.mov>"""
import subprocess
import sys

src, out = sys.argv[1:3]
FPS = 30
probe = lambda *a: subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", *a, "-of", "csv=p=0", src], text=True)
w, h = (int(v) for v in probe("-show_entries", "stream=width,height").strip().split(",")[:2])
times = sorted(float(x.strip(",\n")) for x in probe("-show_entries", "packet=pts_time").splitlines() if x.strip(", "))
end = float(probe("-show_entries", "stream=duration").strip().strip(","))
read = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-fps_mode", "passthrough", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-"], stdout=subprocess.PIPE, bufsize=1 << 24)
write = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{w}x{h}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "14", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
size, n, shown, k = w * h * 3 // 2, 0, None, 0
for i, t in enumerate(times):
    b = read.stdout.read(size)
    if len(b) < size:
        break
    k += 1
    while shown and n / FPS < t:            # the picture before stays until this one comes
        write.stdin.write(shown)
        n += 1
    shown = b
rest = len(read.stdout.read(size))
while n / FPS < end:
    write.stdin.write(shown)
    n += 1
write.stdin.close()
write.wait()
print(f"{k} pictures of {len(times)}{', some left over' if rest else ''}, {n / FPS:.1f} s")

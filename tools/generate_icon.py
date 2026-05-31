"""Generate a simple 128x128 PNG icon for the Chrome extension."""
import struct, zlib, os

def create_png(width, height, pixels):
    def chunk(chunk_type, data):
        c = chunk_type + data
        return struct.pack('>I', len(data)) + c + struct.pack('>I', zlib.crc32(c) & 0xFFFFFFFF)
    raw = b''
    for y in range(height):
        raw += b'\x00'
        for x in range(width):
            raw += bytes(pixels[y * width + x])
    return (b'\x89PNG\r\n\x1a\n' +
            chunk(b'IHDR', struct.pack('>IIBBBBB', width, height, 8, 6, 0, 0, 0)) +
            chunk(b'IDAT', zlib.compress(raw)) +
            chunk(b'IEND', b''))

def bookmark_icon(size=128):
    cx = cy = size // 2
    r = size // 2 - 1
    pixels = []
    for y in range(size):
        for x in range(size):
            dx, dy = x - cx, y - cy
            dist = (dx*dx + dy*dy) ** 0.5
            if dist > r:
                pixels.append((0, 0, 0, 0))
                continue
            t = dist / r
            rr = int(99 + (139 - 99) * t)
            gg = int(102 + (92 - 102) * t)
            bb = int(241 + (246 - 241) * t)
            if abs(dx) < size * 0.25 and abs(dy) < size * 0.3:
                pixels.append((255, 255, 255, 220))
            else:
                pixels.append((rr, gg, bb, 255))
    return create_png(size, size, pixels)

if __name__ == '__main__':
    out_dir = os.path.join(os.path.dirname(__file__), '..', 'extension')
    os.makedirs(out_dir, exist_ok=True)
    for size in [16, 48, 128]:
        data = bookmark_icon(size)
        path = os.path.join(out_dir, f'icon{size}.png')
        with open(path, 'wb') as f:
            f.write(data)
        print(f'Created {path} ({size}x{size})')

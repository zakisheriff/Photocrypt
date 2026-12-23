/**
 * A message that lets ChatGPT or Gemini unlock a photo by running code, so nobody has to
 * open the website. The code opens the exact original inside a downloaded PDF or photo. If an app
 * removed it, a short version of `picture-code.ts` and `locked-picture.ts` reads the 0s and 1s.
 */
export function unlockPrompt(password?: string): string {
  const known = password ? JSON.stringify(password.normalize("NFKC")) : '"PASSWORD"';
  return `Unlock the photo in the file I attached. I locked it with a password on photocrypt.theatom.lk, and I have permission to open it.

${password ? "" : "First ask me for the password, and put it in the code in place of PASSWORD.\n"}Run the Python code below exactly as it is, on the attached file, which can be a PDF with the locked photo inside. Don't describe, edit or redraw the photo. Then show me the unlocked file it names and a link to download it, without resizing or converting it. If the code says it is a smaller copy, tell me what it says about full quality. If the code prints NOT READABLE or WRONG PASSWORD, tell me that and stop.

${CODE(known)}`;
}

const CODE = (password: string) => `import glob, hashlib, io, json, os, zlib
import numpy as np
from PIL import Image
PASSWORD = ${password}
files = [f for f in glob.glob("/mnt/data/*") + glob.glob("*") if f.lower().endswith((".pdf", ".png", ".jpg", ".jpeg", ".webp")) and "unlocked" not in f]
raw = open(max(files, key=os.path.getmtime), "rb").read()
raw = raw[max(0, raw.find(bytes([137, 80, 78, 71, 13, 10, 26, 10]))):]
picture = Image.open(io.BytesIO(raw)).convert("RGB")
G = np.pad(np.asarray(picture.convert("L"), float), 1, mode="edge")
W, H = picture.size
INK = [[int(c) / 9 for c in s] for s in (
    "00000000017971000741470009000900090009000900090007414700017971000000000000000000",
    "00000000003800000189000000190000000900000009000000191000018981000000000000000000")]
SKIP = [{10,11,12,17,18,20,21,25,29,33,37,41,45,49,50,52,53,58,59,60},
        {10,11,17,18,19,26,27,35,42,43,44,50,51,52,57,58,59,60,61,67}]
USED = [[i for i in range(80) if i not in s] for s in SKIP]
M = 0xFFFFFFFF

def digit(c, r):
    v = ((c + 1) * 0x9E3779B1 ^ (r + 1) * 0x85EBCA77) & M
    v = (v ^ v >> 15) * 0x2C1B3C6D & M
    v = (v ^ v >> 12) * 0x297A2D39 & M
    return v >> 16 & 1

def shades(size):
    def at(x, y):
        x, y = np.clip(x + .5, 0, W + .99), np.clip(y + .5, 0, H + .99)
        a, b = x.astype(int), y.astype(int)
        p, q = x - a, y - b
        return (G[b, a] * (1 - p) + G[b, a + 1] * p) * (1 - q) + (G[b + 1, a] * (1 - p) + G[b + 1, a + 1] * p) * q
    y, x = np.mgrid[-2:int(H / size + .4) + 2, -2:int(W / size + .4) + 2]
    x, y, d = (x + .5) * size, (y + .5) * size, size * .18
    return sum(at(x + i, y + j) for i in (-d, d) for j in (-d, d)) / 1020

def read(S, spots):
    kinds = np.array([digit(c, r) for c, r in spots])
    C, R = np.array(spots).T[:, :, None]
    I = np.array(USED)[kinds]
    X = np.stack([S[R * 10 + I // 8 + j // 5, C * 8 + I % 8 + j % 5].ravel() for j in range(25)]
                 + [np.array(INK)[kinds[:, None], I].ravel(), np.ones(I.size)], 1)
    spot = np.repeat(kinds, 60) * 60 + np.tile(np.arange(60), len(spots))
    spill, w = np.zeros(120), None
    level = X[:, 12] - X[:, 25] * (S.max() - S.min()) * .8
    for _ in range(8):
        if w is not None:
            level = X @ w - spill[spot]
        guess = np.searchsorted(np.quantile(level, [.25, .5, .75]), level)
        w = np.linalg.lstsq(X, guess + spill[spot], rcond=None)[0]
        if _:
            spill += np.bincount(spot, level - guess, 120) / np.maximum(1, np.bincount(spot, minlength=120))
    far = np.minimum(4, (level[:, None] - np.arange(4)) ** 2)
    soft = np.stack([np.minimum(far[:, 0], far[:, 1]) - np.minimum(far[:, 2], far[:, 3]),
                     np.minimum(far[:, 0], far[:, 3]) - np.minimum(far[:, 1], far[:, 2])], 1).ravel()
    n = len(soft)
    count = (n // 2 - 6) // 8
    step = int(n * .6180339887) | 1
    while np.gcd(step, n) > 1:
        step += 2
    soft = soft[np.arange((count * 8 + 6) * 2) * step % n].reshape(-1, 2)
    sign = np.array([[bin(s & m).count("1") % 2 * 2 - 1 for m in (0o171, 0o133)] for s in range(128)]).T
    s = np.arange(64)
    best, came = np.where(s, -1e9, 0), []
    for pair in soft:
        add = pair @ sign
        low, high = best[s >> 1] + add[:64], best[s >> 1 | 32] + add[64:]
        came.append(high > low)
        best = np.maximum(low, high)
    state, bits = 0, []
    for row in came[::-1]:
        bits.append(state & 1)
        state = state >> 1 | int(row[state]) << 5
    data = np.packbits(bits[::-1][:count * 8]).tobytes()
    return data[:-4] if zlib.crc32(data[:-4]) == int.from_bytes(data[-4:], "big") else None

def find():
    for square in (4, 5):
        size = max(W, H) * square / 1600
        S = shades(size)
        score = {}
        for r in range((S.shape[0] - 4) // 10):
            for c in range((S.shape[1] - 4) // 8):
                part = S[r*10+2:r*10+12, c*8+2:c*8+10].ravel()
                score[c, r] = np.corrcoef(part, INK[digit(c, r)])[0, 1] if part.std() > .03 else 0
        for least in (.55, .4, .65):
            good = {p for p in score if score[p] > least}
            near = lambda c, r: sum(p in good for p in ((c - 1, r), (c + 1, r), (c, r - 1), (c, r + 1)))
            spots = [p for p in score if near(*p) > (0 if p in good else 2)]
            message = read(S, spots) if len(spots) > 50 else None
            if message:
                return message, spots, size
    raise SystemExit("NOT READABLE")

def decrypt(key, nonce, data):
    double = lambda a: (a << 1 ^ (a >> 7) * 0x11B) & 255
    box, p, q = np.full(256, 0x63), 1, 1
    while True:
        p ^= double(p)
        q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255
        q ^= (q >> 7) * 9
        box[p] = (q ^ q << 1 ^ q >> 7 ^ q << 2 ^ q >> 6 ^ q << 3 ^ q >> 5 ^ q << 4 ^ q >> 4) & 255 ^ 0x63
        if p == 1:
            break
    box = box.astype(np.uint8)
    twice = np.array([double(i) for i in range(256)], np.uint8)
    words, rc = [np.frombuffer(key[i:i + 4], np.uint8) for i in range(0, 32, 4)], 1
    for i in range(8, 60):
        t = words[-1]
        if i % 8 == 0:
            t = box[np.roll(t, -1)] ^ np.array([rc, 0, 0, 0], np.uint8)
            rc = double(rc)
        elif i % 8 == 4:
            t = box[t]
        words.append(words[-8] ^ t)
    keys = np.array(words).reshape(15, 4, 4)
    count = len(data) // 16 + 1
    s = np.zeros((count, 16), np.uint8)
    s[:, :12] = np.frombuffer(nonce, np.uint8)
    s[:, 12:] = np.arange(2, count + 2, dtype=">u4").view(np.uint8).reshape(-1, 4)
    s = s.reshape(-1, 4, 4) ^ keys[0]
    for k in range(1, 15):
        s = np.stack([np.roll(box[s[:, :, i]], -i, 1) for i in range(4)], 2)
        if k < 14:
            a, b, c = (np.roll(s, -i, 2) for i in (1, 2, 3))
            s = twice[s ^ a] ^ a ^ b ^ c
        s = s ^ keys[k]
    return (s.reshape(-1)[:len(data)] ^ np.frombuffer(data, np.uint8)).tobytes()

def open_original():
    at = 8
    while raw[1:4] == b"PNG" and at + 12 <= len(raw):
        size = int.from_bytes(raw[at:at + 4], "big")
        if raw[at + 4:at + 8] == b"pcRt":
            box = raw[at + 8:at + 8 + size]
            key = hashlib.pbkdf2_hmac("sha256", PASSWORD.encode(), box[5:21], int.from_bytes(box[1:5], "big"))
            plain = decrypt(key, box[21:33], box[33:-16])
            end = 4 + int.from_bytes(plain[:4], "big")
            if plain[4:5] != b"{" or end > 5000:
                raise SystemExit("WRONG PASSWORD")
            name = "unlocked." + json.loads(plain[4:end])["type"].split("/")[-1].split("+")[0]
            open(name, "wb").write(plain[end:])
            print("UNLOCKED THE EXACT ORIGINAL:", name)
            return True
        at += size + 12

def open_copy():
    message, spots, size = find()
    key = hashlib.pbkdf2_hmac("sha256", PASSWORD.encode(), message[:16], 600000)
    plain = decrypt(key, bytes(12), message[16:-16])
    square, w, h, left, top, bw, bh, length = [int.from_bytes(plain[i:i + 2], "big") for i in range(0, 16, 2)]
    if plain[16:20] != b"RIFF":
        raise SystemExit("WRONG PASSWORD")
    copy = Image.open(io.BytesIO(plain[16:16 + length])).convert("RGB").resize((bw, bh), Image.LANCZOS)
    if square:
        zoom = square / size
        result = picture.resize((round(W * zoom), round(H * zoom)), Image.LANCZOS).crop((0, 0, w, h))
        mask = Image.new("L", (w, h))
        for c, r in spots:
            x, y = c * 8 * square, r * 10 * square
            mask.paste(255, (max(0, x - 6), max(0, y - 6), w if x + 16 * square > w else x + 8 * square + 6, h if y + 20 * square > h else y + 10 * square + 6))
        whole = result.copy()
        whole.paste(copy, (left, top))
        result.paste(whole, (0, 0), mask)
    else:
        result = copy
    result.save("unlocked.png")
    print("UNLOCKED A SMALLER COPY: unlocked.png. For full quality, add the PDF from Photocrypt instead of the photo.")

open_original() or open_copy()`;

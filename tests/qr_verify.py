#!/usr/bin/env python3
"""Independent QR check: renders each matrix from qr.json and decodes it with OpenCV.
Exit 0 only if every decoded string equals the encoded text."""
import json, sys
import numpy as np
import cv2

data = json.load(open(sys.argv[1]))
ok_all = True
detector = cv2.QRCodeDetector()
for item in data:
    rows = np.array(item["rows"], dtype=np.uint8)
    scale, border = 8, 4
    img = np.full(((rows.shape[0] + 2 * border) * scale,) * 2, 255, dtype=np.uint8)
    for y in range(rows.shape[0]):
        for x in range(rows.shape[1]):
            if rows[y, x]:
                img[(y + border) * scale:(y + border + 1) * scale, (x + border) * scale:(x + border + 1) * scale] = 0
    decoded, _, _ = detector.detectAndDecode(img)
    match = decoded == item["text"]
    ok_all &= match
    print(("PASS" if match else "FAIL"), f"size={item['size']}", repr(item["text"][:60]), "->", repr(decoded[:60]))
print("ALL PASS" if ok_all else "SOME FAILED")
sys.exit(0 if ok_all else 1)

"""Turn side-view pose points from a video into a looping Lottie figure.

    python3 lottie_from_pose.py pose.json squat.json --accent legs

pose.json comes from pose_from_video.swift. The output follows the contract in
app/src/ui/exerciseAnimations.ts: layers named `body`, `accent` and `ground`.
Film one rep that starts and ends in the same position, so the loop has no jump.
"""
import argparse
import json
from pathlib import Path
from typing import Dict, List, Tuple

BOX, FLOOR, TALLEST, SMOOTH = 120, 104.0, 86.0, 2
LIMBS = ('Shoulder', 'Elbow', 'Wrist', 'Hip', 'Knee', 'Ankle')
MIN_CONFIDENCE = 0.1

Point = Tuple[float, float]
Pose = Dict[str, Point]


def _fill(values: list) -> list:
    """Replace each missed point with a line between the nearest frames that saw it."""
    seen = [i for i, v in enumerate(values) if v is not None]
    if not seen:
        raise ValueError('a joint was never detected; film the whole body from the side')
    out = []
    for i in range(len(values)):
        before = max((s for s in seen if s <= i), default=seen[0])
        after = min((s for s in seen if s >= i), default=seen[-1])
        t = 0 if after == before else (i - before) / (after - before)
        a, b = values[before], values[after]
        out.append((a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t))
    return out


def _smooth(values: list) -> list:
    out = []
    for i in range(len(values)):
        window = values[max(0, i - SMOOTH): i + SMOOTH + 1]
        out.append((sum(p[0] for p in window) / len(window), sum(p[1] for p in window) / len(window)))
    return out


def normalise(data: dict) -> List[Pose]:
    """Pose per frame in the 120x120 box, floor at y=104, facing right."""
    frames = data['frames']

    def confidence(side: str) -> float:
        return sum(f.get(side + part, [0, 0, 0])[2] for f in frames for part in LIMBS)

    near = max(('right', 'left'), key=confidence)
    far = 'left' if near == 'right' else 'right'
    names = {'head': 'nose', 'neck': 'neck'}
    for part in LIMBS:
        names[part.lower() + 'Near'] = near + part
        names[part.lower() + 'Far'] = far + part

    tracks = {}
    for name, source in names.items():
        raw = [f.get(source) for f in frames]
        tracks[name] = _smooth(_fill([p[:2] if p and p[2] >= MIN_CONFIDENCE else None for p in raw]))
    tracks['hip'] = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) for a, b in zip(tracks['hipNear'], tracks['hipFar'])]

    mirror = -1 if sum(h[0] - n[0] for h, n in zip(tracks['head'], tracks['neck'])) < 0 else 1
    xs = [p[0] * mirror for t in tracks.values() for p in t]
    ys = [p[1] for t in tracks.values() for p in t]
    floor = max(p[1] for p in tracks['ankleNear'])
    # One scale for the whole clip, so the figure does not grow as it moves.
    scale = min(TALLEST / max(floor - min(ys), 1), 100 / max(max(xs) - min(xs), 1))
    centre = (max(xs) + min(xs)) / 2

    def place(p: Point) -> Point:
        return (round(BOX / 2 + (p[0] * mirror - centre) * scale, 2),
                round(min(FLOOR + (p[1] - floor) * scale, BOX), 2))

    return [{name: place(track[i]) for name, track in tracks.items()} for i in range(len(frames))]


def _still(value) -> dict:
    return {'a': 0, 'k': value}


def _animated(values: list) -> dict:
    keys = [{'t': t, 's': v, 'i': {'x': 1, 'y': 1}, 'o': {'x': 0, 'y': 0}} for t, v in enumerate(values)]
    return {'a': 1, 'k': keys}


GROUP_TRANSFORM = {'ty': 'tr', 'p': _still([0, 0]), 'a': _still([0, 0]), 's': _still([100, 100]),
                   'r': _still(0), 'o': _still(100)}


def _path(points: list) -> dict:
    zeros = [[0, 0]] * len(points)
    return {'c': False, 'v': [list(p) for p in points], 'i': zeros, 'o': zeros}


def _stroke(poses: List[Pose], joints: tuple, width: float) -> dict:
    values = [[_path([pose[j] for j in joints])] for pose in poses]
    return {'ty': 'gr', 'it': [
        {'ty': 'sh', 'ks': _animated(values)},
        {'ty': 'st', 'c': _still([0, 0, 0, 1]), 'o': _still(100), 'w': _still(width), 'lc': 2, 'lj': 2},
        GROUP_TRANSFORM,
    ]}


def _head(poses: List[Pose]) -> dict:
    return {'ty': 'gr', 'it': [
        {'ty': 'el', 'p': _animated([list(p['head']) for p in poses]), 's': _still([15, 15])},
        {'ty': 'fl', 'c': _still([0, 0, 0, 1]), 'o': _still(100)},
        GROUP_TRANSFORM,
    ]}


def _layer(index: int, name: str, shapes: list, length: int, opacity: int = 100) -> dict:
    transform = {'o': _still(opacity), 'r': _still(0), 'p': _still([0, 0, 0]),
                 'a': _still([0, 0, 0]), 's': _still([100, 100, 100])}
    return {'ddd': 0, 'ind': index, 'ty': 4, 'nm': name, 'ks': transform, 'shapes': shapes,
            'ip': 0, 'op': length, 'st': 0}


def build(data: dict, accent: str = 'legs') -> dict:
    poses = normalise(data)
    n = len(poses)

    def limbs(side: str) -> dict:
        return {
            'legs': [_stroke(poses, ('hip', 'knee' + side, 'ankle' + side), 7)],
            'arms': [_stroke(poses, ('neck', 'shoulder' + side, 'elbow' + side, 'wrist' + side), 6)],
        }

    near, far = limbs('Near'), limbs('Far')
    torso = [_stroke(poses, ('neck', 'hip'), 10)]
    core = {**near, 'core': torso}
    top = [_head(poses)] + [s for part, shapes in core.items() if part != accent for s in shapes]
    floor = {'ty': 'gr', 'it': [
        {'ty': 'sh', 'ks': _still(_path([(16, 108), (104, 108)]))},
        {'ty': 'st', 'c': _still([0, 0, 0, 1]), 'o': _still(100), 'w': _still(4), 'lc': 2, 'lj': 2},
        GROUP_TRANSFORM,
    ]}
    # Lottie draws the first layer on top.
    layers = [
        _layer(1, 'accent', core[accent], n),
        _layer(2, 'body', top, n),
        _layer(3, 'body', [s for shapes in far.values() for s in shapes], n, opacity=42),
        _layer(4, 'ground', [floor], n),
    ]
    return {'v': '5.7.0', 'fr': data['fps'], 'ip': 0, 'op': n, 'w': BOX, 'h': BOX, 'layers': layers}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('pose', type=Path)
    parser.add_argument('out', type=Path)
    parser.add_argument('--accent', choices=('legs', 'arms', 'core'), default='legs')
    args = parser.parse_args()
    animation = build(json.loads(args.pose.read_text()), args.accent)
    args.out.write_text(json.dumps(animation, separators=(',', ':')))


if __name__ == '__main__':
    main()

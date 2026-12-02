"""Clive's black wolf: custom emoji and animated stickers for Clivo.
Writes public/clivo/wolf/<name>.svg (emoji) and public/clivo/wolf/a/<name>.svg (animated stickers).
Run: python3 source/wolf.py  — the files are committed, so the site build does not need this."""
import os
ROOT = os.path.join(os.path.dirname(__file__), '..', 'public', 'clivo', 'wolf')

FUR, FUR2, MUZ, INEAR, NOSE = '#1D1D21', '#2B2B31', '#3D3D45', '#55555F', '#0A0A0B'
EYE, PUP, BROW, LINE = '#F5B83D', '#121212', '#8A8A96', '#0A0A0B'
RED, PINK, BLUE, GOLD, WHITE = '#E5484D', '#F07A8C', '#5CB8FF', '#F5C04A', '#FFFFFF'

EAR_L = 'M30 60 L32 15 Q34 9 39 13 L61 35 Z'
EAR_R = 'M98 60 L96 15 Q94 9 89 13 L67 35 Z'
HEAD = ('M24 70 C24 43 42 30 64 30 C86 30 104 43 104 70 L113 81 L101 84 L107 94 L93 95 '
        'C88 105 77 111 64 111 C51 111 40 105 35 95 L21 94 L27 84 L15 81 Z')
MUZZLE = 'M47 85 C47 74 55 70 64 70 C73 70 81 74 81 85 C81 97 73 103 64 103 C55 103 47 97 47 85 Z'
NOSE_P = 'M56.5 77.5 Q64 73 71.5 77.5 Q70.5 85 64 87.5 Q57.5 85 56.5 77.5 Z'
LX, RX, EY = 47, 81, 63


def silhouette(extra=''):
    """the white sticker edge behind everything"""
    return (f'<g fill="{WHITE}" stroke="{WHITE}" stroke-width="9" stroke-linejoin="round">'
            f'<path d="{EAR_L}"/><path d="{EAR_R}"/><path d="{HEAD}"/>{extra}</g>')


def head():
    return (f'<path d="{EAR_L}" fill="{FUR}"/><path d="{EAR_R}" fill="{FUR}"/>'
            f'<path d="M37 46 L37 23 L54 37 Z" fill="{INEAR}"/><path d="M91 46 L91 23 L74 37 Z" fill="{INEAR}"/>'
            f'<path d="{HEAD}" fill="{FUR}"/>'
            f'<path d="M64 34 C58 44 58 56 64 66 C70 56 70 44 64 34 Z" fill="{FUR2}"/>'
            f'<path d="M27 84 L21 94 L35 95 C38 100 42 103 46 105 C40 96 36 90 27 84 Z" fill="{FUR2}"/>'
            f'<path d="M101 84 L107 94 L93 95 C90 100 86 103 82 105 C88 96 92 90 101 84 Z" fill="{FUR2}"/>'
            f'<path d="{MUZZLE}" fill="{MUZ}"/>'
            f'<path d="{NOSE_P}" fill="{NOSE}"/><ellipse cx="61" cy="77.6" rx="2.6" ry="1.4" fill="#fff" opacity=".45"/>')


# ---------------- eyes ----------------
def eye(x, y, dx=0, dy=0, s=1.0, pupil=1.0):
    return (f'<ellipse cx="{x}" cy="{y}" rx="{7.6*s:.1f}" ry="{8.2*s:.1f}" fill="{EYE}"/>'
            f'<ellipse cx="{x+dx}" cy="{y+dy}" rx="{3.2*s*pupil:.1f}" ry="{5.4*s*pupil:.1f}" fill="{PUP}"/>'
            f'<circle cx="{x+dx+2.2*s:.1f}" cy="{y+dy-3*s:.1f}" r="{1.9*s:.1f}" fill="#fff"/>')


def eyes(kind='open', dx=0, dy=0):
    if kind == 'open':
        return eye(LX, EY, dx, dy) + eye(RX, EY, dx, dy)
    if kind == 'big':
        return eye(LX, EY - 1, dx, dy, 1.22, .62) + eye(RX, EY - 1, dx, dy, 1.22, .62)
    if kind == 'happy':   # closed, smiling ∩
        return ''.join(f'<path d="M{x-8} {EY+2} Q{x} {EY-8} {x+8} {EY+2}" fill="none" stroke="{EYE}" stroke-width="3.6" stroke-linecap="round"/>' for x in (LX, RX))
    if kind == 'closed':  # asleep ∪
        return ''.join(f'<path d="M{x-8} {EY} Q{x} {EY+6} {x+8} {EY}" fill="none" stroke="{BROW}" stroke-width="3" stroke-linecap="round"/>' for x in (LX, RX))
    if kind == 'tight':   # laughing hard: > <
        return (f'<path d="M{LX-7} {EY-6} L{LX+6} {EY} L{LX-7} {EY+6}" fill="none" stroke="{EYE}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>'
                f'<path d="M{RX+7} {EY-6} L{RX-6} {EY} L{RX+7} {EY+6}" fill="none" stroke="{EYE}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>')
    if kind == 'heart':
        return ''.join(heart(x, EY, 1.15) for x in (LX, RX))
    if kind == 'x':
        return ''.join(f'<path d="M{x-6} {EY-6} L{x+6} {EY+6} M{x+6} {EY-6} L{x-6} {EY+6}" stroke="{EYE}" stroke-width="3.6" stroke-linecap="round"/>' for x in (LX, RX))
    if kind == 'wink':
        return eye(LX, EY) + f'<path d="M{RX-8} {EY+2} Q{RX} {EY-8} {RX+8} {EY+2}" fill="none" stroke="{EYE}" stroke-width="3.6" stroke-linecap="round"/>'
    if kind == 'half':    # heavy lids
        return ''.join(eye(x, EY, dx, 1) + f'<path d="M{x-9} {EY-9} H{x+9} V{EY-1} Q{x} {EY+1} {x-9} {EY-1} Z" fill="{FUR}"/>' for x in (LX, RX))
    if kind == 'angry':
        return ''.join(eye(x, EY + 1, 0, 1, 1, .8) for x in (LX, RX)) + \
            f'<path d="M{LX-10} {EY-11} L{LX+10} {EY-2} L{LX+10} {EY-12} Z" fill="{FUR}"/><path d="M{RX+10} {EY-11} L{RX-10} {EY-2} L{RX-10} {EY-12} Z" fill="{FUR}"/>'
    return ''


def brows(kind):
    if kind == 'sad':
        return f'<path d="M{LX-8} {EY-12} L{LX+6} {EY-17}" stroke="{BROW}" stroke-width="3" stroke-linecap="round"/><path d="M{RX+8} {EY-12} L{RX-6} {EY-17}" stroke="{BROW}" stroke-width="3" stroke-linecap="round"/>'
    if kind == 'angry':
        return f'<path d="M{LX-9} {EY-17} L{LX+8} {EY-10}" stroke="{BROW}" stroke-width="3.6" stroke-linecap="round"/><path d="M{RX+9} {EY-17} L{RX-8} {EY-10}" stroke="{BROW}" stroke-width="3.6" stroke-linecap="round"/>'
    if kind == 'raise':
        return f'<path d="M{LX-8} {EY-13} L{LX+7} {EY-13}" stroke="{BROW}" stroke-width="3" stroke-linecap="round"/><path d="M{RX-8} {EY-15} Q{RX} {EY-22} {RX+8} {EY-16}" fill="none" stroke="{BROW}" stroke-width="3" stroke-linecap="round"/>'
    if kind == 'up':
        return f'<path d="M{LX-8} {EY-15} Q{LX} {EY-20} {LX+8} {EY-15}" fill="none" stroke="{BROW}" stroke-width="3" stroke-linecap="round"/><path d="M{RX-8} {EY-15} Q{RX} {EY-20} {RX+8} {EY-15}" fill="none" stroke="{BROW}" stroke-width="3" stroke-linecap="round"/>'
    return ''


# ---------------- mouths ----------------
def mouth(kind):
    stem = f'<path d="M64 87 L64 91" stroke="{LINE}" stroke-width="2.4" stroke-linecap="round"/>'
    st = f'fill="none" stroke="{LINE}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"'
    if kind == 'smile':
        return stem + f'<path d="M55 91 Q59.5 96.5 64 91 Q68.5 96.5 73 91" {st}/>'
    if kind == 'grin':
        return stem + f'<path d="M51 90 Q64 109 77 90 Q64 95 51 90 Z" fill="#7A2232"/><ellipse cx="64" cy="100" rx="6.5" ry="3.6" fill="{PINK}"/>'
    if kind == 'laugh':
        return stem + f'<path d="M50 90 Q64 113 78 90 Q64 94 50 90 Z" fill="#7A2232"/><ellipse cx="64" cy="101" rx="7" ry="4" fill="{PINK}"/><path d="M53 91.5 Q64 95 75 91.5 L74 94 Q64 97 54 94 Z" fill="#fff"/>'
    if kind == 'o':
        return f'<ellipse cx="64" cy="96" rx="4.6" ry="5.6" fill="#4A1620"/>'
    if kind == 'bigo':
        return f'<ellipse cx="64" cy="97" rx="7" ry="8.5" fill="#4A1620"/><ellipse cx="64" cy="101" rx="4.2" ry="2.6" fill="{PINK}"/>'
    if kind == 'frown':
        return stem + f'<path d="M55 97 Q64 89 73 97" {st}/>'
    if kind == 'flat':
        return stem + f'<path d="M57 94 L71 94" {st}/>'
    if kind == 'smirk':
        return stem + f'<path d="M57 93 Q66 97 74 89" {st}/>'
    if kind == 'wavy':
        return f'<path d="M54 95 q2.5 -3 5 0 t5 0 t5 0 t5 0" {st}/>'
    if kind == 'tongue':
        return stem + f'<path d="M55 91 Q59.5 96.5 64 91 Q68.5 96.5 73 91" {st}/><path d="M60 94 Q60 103 65 103 Q70 103 69 94 Z" fill="{PINK}" stroke="{LINE}" stroke-width="1.6"/><path d="M64.5 96 L64.5 100" stroke="#C4566A" stroke-width="1.4" stroke-linecap="round"/>'
    if kind == 'wail':
        return f'<path d="M51 102 Q64 84 77 102 Q64 98 51 102 Z" fill="#4A1620"/>'
    if kind == 'teeth':
        return (f'<path d="M51 90 Q64 86 77 90 L76 100 Q64 104 52 100 Z" fill="#4A1620"/>'
                f'<path d="M52 91 L56 96 L60 91.5 L64 96 L68 91.5 L72 96 L76 91 Z" fill="#fff"/><path d="M53 100 L56 97 L59 100.6 Z M75 100 L72 97 L69 100.6 Z" fill="#fff"/>')
    if kind == 'howl':
        return f'<ellipse cx="64" cy="97" rx="6" ry="9" fill="#4A1620"/>'
    if kind == 'small':
        return f'<path d="M60 94 Q64 96.5 68 94" {st}/>'
    return ''


# ---------------- extras ----------------
def heart(x, y, s=1.0, color=RED):
    return (f'<path transform="translate({x} {y}) scale({s})" d="M0 7 C-9 0 -9 -8 -4 -8 C-1.5 -8 0 -6 0 -4 C0 -6 1.5 -8 4 -8 C9 -8 9 0 0 7 Z" fill="{color}"/>')


def tear(x, y, s=1.0):
    return f'<path transform="translate({x} {y}) scale({s})" d="M0 -6 C3 -1 5 2 5 4.5 A5 5 0 0 1 -5 4.5 C-5 2 -3 -1 0 -6 Z" fill="{BLUE}"/>'


def blush():
    return f'<ellipse cx="38" cy="78" rx="7" ry="4" fill="{PINK}" opacity=".7"/><ellipse cx="90" cy="78" rx="7" ry="4" fill="{PINK}" opacity=".7"/>'


def sweat():
    return tear(100, 48, 1.3) + '<path d="M98.5 46 Q97 50 98.5 52" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/>'


def glasses():
    return (f'<path d="M34 56 H58 Q60 56 59 60 L57 68 Q56 72 52 72 H42 Q37 72 36 68 Z" fill="#050505"/>'
            f'<path d="M94 56 H70 Q68 56 69 60 L71 68 Q72 72 76 72 H86 Q91 72 92 68 Z" fill="#050505"/>'
            f'<path d="M58 59 H70" stroke="#050505" stroke-width="3"/><path d="M28 58 H35 M93 58 H100" stroke="#050505" stroke-width="3" stroke-linecap="round"/>'
            f'<path d="M40 59 L47 59 L42 66 Z M74 59 L81 59 L76 66 Z" fill="#fff" opacity=".35"/>')


def anger():
    return f'<g stroke="{RED}" stroke-width="3" stroke-linecap="round" fill="none"><path d="M90 30 q3 4 0 8 M98 30 q-3 4 0 8 M88 33 q4 3 8 0 M88 37 q4 -3 8 0"/></g>'


def zzz(cls=''):
    return (f'<g fill="{WHITE}" stroke="{FUR}" stroke-width="1.2" font-family="Arial,Helvetica,sans-serif" font-weight="900"{cls}>'
            f'<text x="96" y="48" font-size="22">Z</text><text x="110" y="30" font-size="16">z</text><text x="118" y="16" font-size="11">z</text></g>')


def question():
    return f'<text x="96" y="44" font-family="Arial,Helvetica,sans-serif" font-size="38" font-weight="900" fill="{GOLD}" stroke="#fff" stroke-width="2.5" paint-order="stroke">?</text>'


def stars():
    st = lambda x, y, s: f'<path transform="translate({x} {y}) scale({s})" d="M0 -6 L1.8 -1.8 L6 0 L1.8 1.8 L0 6 L-1.8 1.8 L-6 0 L-1.8 -1.8 Z" fill="{GOLD}"/>'
    return st(30, 30, 1) + st(98, 26, 1.2) + st(110, 48, .8)


def party_hat():
    return (f'<g transform="rotate(-14 64 30)"><path d="M50 36 L64 2 L78 36 Z" fill="{GOLD}" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>'
            f'<path d="M54 25 L74 25 M58 16 L70 16" stroke="{RED}" stroke-width="4"/><circle cx="64" cy="3" r="4.5" fill="{RED}" stroke="#fff" stroke-width="2"/></g>')


def confetti(cls=''):
    bits = [(18, 30, RED, 20), (110, 22, BLUE, -30), (100, 60, GOLD, 40), (20, 64, '#3FB950', -15), (34, 14, '#B57BFF', 60), (90, 12, PINK, 10)]
    return f'<g{cls}>' + ''.join(f'<rect x="{x}" y="{y}" width="6" height="3.4" rx="1" fill="{c}" transform="rotate({r} {x} {y})"/>' for x, y, c, r in bits) + '</g>'


def note(x, y, s=1.0):
    return (f'<g transform="translate({x} {y}) scale({s})"><path d="M0 0 V-14 L10 -17 V-3" fill="none" stroke="{WHITE}" stroke-width="2.6" stroke-linejoin="round"/>'
            f'<ellipse cx="-2.5" cy="0" rx="3.4" ry="2.6" fill="{WHITE}"/><ellipse cx="7.5" cy="-3" rx="3.4" ry="2.6" fill="{WHITE}"/></g>')


def paw_thumb(cls=''):
    return (f'<g{cls}><g stroke="{WHITE}" stroke-width="7" stroke-linejoin="round" fill="{WHITE}"><rect x="84" y="88" width="30" height="26" rx="10"/><rect x="88" y="66" width="11" height="28" rx="5.5"/></g>'
            f'<rect x="84" y="88" width="30" height="26" rx="10" fill="{FUR}"/><rect x="88" y="66" width="11" height="28" rx="5.5" fill="{FUR}"/>'
            f'<path d="M94 96 H110 M94 103 H110" stroke="{FUR2}" stroke-width="2" stroke-linecap="round"/><ellipse cx="93.5" cy="70" rx="3" ry="2.3" fill="{MUZ}"/></g>')


def paw_wave(cls=''):
    return (f'<g{cls}><g stroke="{WHITE}" stroke-width="7" stroke-linejoin="round" fill="{WHITE}"><path d="M98 112 L102 84 C96 82 94 72 100 68 C104 62 116 62 119 70 C123 76 120 84 114 86 L112 112 Z"/></g>'
            f'<path d="M98 112 L102 84 C96 82 94 72 100 68 C104 62 116 62 119 70 C123 76 120 84 114 86 L112 112 Z" fill="{FUR}"/>'
            f'<ellipse cx="109" cy="77" rx="5.5" ry="4.5" fill="{MUZ}"/><circle cx="102" cy="70" r="2.4" fill="{MUZ}"/><circle cx="108" cy="67" r="2.4" fill="{MUZ}"/><circle cx="115" cy="69" r="2.4" fill="{MUZ}"/></g>')


def hold_heart(cls=''):
    return f'<g{cls}>' + heart(64, 116, 2.1, RED) + f'<path d="M57 108 q3 -3 6 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".6"/></g>'


def svg(body, style=''):
    st = f'<style>{style}</style>' if style else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">{st}{body}</svg>'


def face(e='open', m='smile', b='', dx=0, dy=0):
    return brows(b) + eyes(e, dx, dy) + mouth(m)


def wolf(fc, back='', front='', sil=''):
    return silhouette(sil) + back + head() + fc + front


# ---------------- the emoji set ----------------
EMOJI = {
    'happy':   (wolf(face('open', 'grin')),                                   '🙂'),
    'grin':    (wolf(face('happy', 'grin')),                                  '😄'),
    'laugh':   (wolf(face('tight', 'laugh')),                                 '😆'),
    'joy':     (wolf(face('happy', 'laugh') + tear(36, 70) + tear(92, 70)),   '😂'),
    'love':    (wolf(face('heart', 'grin')),                                  '😍'),
    'kiss':    (wolf(face('wink', 'small'), front=heart(92, 98, 1.1)),        '😘'),
    'wink':    (wolf(face('wink', 'tongue')),                                 '😜'),
    'cool':    (wolf(face('open', 'smirk') + glasses()),                      '😎'),
    'think':   (wolf(face('open', 'flat', 'raise', -2, -3), front=question()),'🤔'),
    'wow':     (wolf(face('big', 'o', 'up')),                                 '😮'),
    'shock':   (wolf(face('big', 'bigo', 'up') + sweat()),                    '😱'),
    'sad':     (wolf(face('open', 'frown', 'sad', 0, 2)),                     '😢'),
    'cry':     (wolf(face('closed', 'wail', 'sad') + tear(38, 74, 1.2) + tear(90, 74, 1.2) + tear(34, 88, .9) + tear(94, 88, .9)), '😭'),
    'angry':   (wolf(face('angry', 'teeth', 'angry'), front=anger()),        '😠'),
    'sleepy':  (wolf(face('closed', 'small'), front=zzz()),                   '😴'),
    'shy':     (wolf(blush() + face('open', 'wavy', 'sad', -3, 2)),           '😊'),
    'smug':    (wolf(face('half', 'smirk', '', 2)),                           '😏'),
    'awkward': (wolf(face('open', 'wavy', 'sad') + sweat()),                  '😅'),
    'party':   (wolf(face('happy', 'laugh'), front=party_hat() + confetti()), '🥳'),
    'dizzy':   (wolf(face('x', 'wavy'), front=stars()),                       '😵'),
    'howl':    (wolf(face('closed', 'howl'), front=note(100, 36) + note(20, 30, .8)), '🐺'),
    'thumbs':  (wolf(face('happy', 'grin'), front=paw_thumb()),               '👍'),
    'wave':    (wolf(face('open', 'grin'), front=paw_wave()),                 '👋'),
    'heart':   (wolf(blush() + face('happy', 'small'), front=hold_heart()),  '❤️'),
}

# ---------------- animated stickers ----------------
A = 'transform-box:fill-box;transform-origin:center;'
ANIM = {
    'wave': (wolf(face('open', 'grin'), front=paw_wave(' class="pw"')),
             '.pw{transform-box:fill-box;transform-origin:20% 100%;animation:w 1.1s ease-in-out infinite}@keyframes w{0%,100%{transform:rotate(0)}25%{transform:rotate(-16deg)}75%{transform:rotate(12deg)}}'),
    'laugh': ('<g class="b">' + wolf(face('tight', 'laugh')) + '</g>',
              '.b{' + A + 'animation:b .5s ease-in-out infinite}@keyframes b{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}'),
    'love': (wolf(face('heart', 'grin')) + ''.join(f'<g class="h h{i}">{heart(x, 110, s)}</g>' for i, (x, s) in enumerate([(24, 1.2), (104, 1), (64, .9)])),
             '.h{' + A + 'opacity:0;animation:h 2.4s ease-in infinite}.h1{animation-delay:.8s}.h2{animation-delay:1.6s}@keyframes h{0%{opacity:0;transform:translateY(0) scale(.6)}20%{opacity:1}100%{opacity:0;transform:translateY(-100px) scale(1.3)}}'),
    'cry': (wolf(face('closed', 'wail', 'sad')) + ''.join(f'<g class="t t{i}">{tear(x, 72, 1.2)}</g>' for i, x in enumerate([38, 90, 38, 90])),
            '.t{' + A + 'animation:t 1.2s ease-in infinite}.t1{animation-delay:.3s}.t2{animation-delay:.6s}.t3{animation-delay:.9s}@keyframes t{0%{transform:translateY(0);opacity:1}100%{transform:translateY(40px);opacity:0}}'),
    'angry': ('<g class="s">' + wolf(face('angry', 'teeth', 'angry'), front='<g class="a">' + anger() + '</g>') + '</g>',
              '.s{' + A + 'animation:s .25s linear infinite}.a{' + A + 'animation:a .6s ease-in-out infinite}@keyframes s{25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}@keyframes a{50%{transform:scale(1.35)}}'),
    'party': ('<g class="b">' + wolf(face('happy', 'laugh'), front=party_hat()) + '</g>' + confetti(' class="c"') + confetti(' class="c c2"'),
              '.b{' + A + 'animation:b .6s ease-in-out infinite}.c{animation:c 1.8s linear infinite}.c2{animation-delay:.9s}@keyframes b{50%{transform:translateY(-7px)}}@keyframes c{0%{transform:translateY(-30px);opacity:1}100%{transform:translateY(90px);opacity:0}}'),
    'sleepy': ('<g class="br">' + wolf(face('closed', 'small')) + '</g>' + ''.join(f'<text class="z z{i}" x="96" y="44" font-family="Arial,sans-serif" font-weight="900" font-size="{s}" fill="#fff" stroke="{FUR}" stroke-width="1.2">Z</text>' for i, s in enumerate([16, 13, 10])),
               '.br{' + A + 'animation:br 3s ease-in-out infinite}.z{opacity:0;animation:z 3s ease-out infinite}.z1{animation-delay:1s}.z2{animation-delay:2s}@keyframes br{50%{transform:scale(1.03)}}@keyframes z{0%{opacity:0;transform:translate(0,0)}20%{opacity:1}100%{opacity:0;transform:translate(18px,-34px)}}'),
    'howl': ('<g class="tl">' + wolf(face('closed', 'howl')) + '</g>' + ''.join(f'<g class="n n{i}">{note(x, 44, .9)}</g>' for i, x in enumerate([98, 22, 104])),
             '.tl{transform-box:fill-box;transform-origin:50% 90%;animation:tl 2s ease-in-out infinite}.n{opacity:0;animation:n 2s ease-out infinite}.n1{animation-delay:.7s}.n2{animation-delay:1.4s}@keyframes tl{50%{transform:rotate(-6deg) translateY(-3px)}}@keyframes n{0%{opacity:0;transform:translateY(0)}25%{opacity:1}100%{opacity:0;transform:translateY(-36px)}}'),
    'thumbs': (wolf(face('happy', 'grin'), front=paw_thumb(' class="p"')),
               '.p{transform-box:fill-box;transform-origin:50% 100%;animation:p 1s cubic-bezier(.34,1.6,.55,1) infinite}@keyframes p{0%,60%,100%{transform:scale(1)}30%{transform:scale(1.22) rotate(-8deg)}}'),
    'wink': (wolf(face('open', 'tongue')) + f'<g class="l"><path d="M{RX-10} {EY-10} H{RX+10} V{EY+10} H{RX-10} Z" fill="{FUR}"/><path d="M{RX-8} {EY+2} Q{RX} {EY-8} {RX+8} {EY+2}" fill="none" stroke="{EYE}" stroke-width="3.6" stroke-linecap="round"/></g>',
             '.l{opacity:0;animation:l 2.4s steps(1) infinite}@keyframes l{0%,55%{opacity:0}60%,80%{opacity:1}85%{opacity:0}}'),
    'dizzy': (wolf(face('x', 'wavy')) + f'<g class="o">{stars()}</g>',
              '.o{transform-origin:64px 40px;animation:o 2s linear infinite}@keyframes o{to{transform:rotate(360deg)}}'),
    'heart': (wolf(blush() + face('happy', 'small'), front=hold_heart(' class="hb"')),
              '.hb{transform-box:fill-box;transform-origin:center;animation:hb 1s ease-in-out infinite}@keyframes hb{0%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(1)}45%{transform:scale(1.12)}}'),
}

if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'a'), exist_ok=True)
    for k, (body, _) in EMOJI.items():
        open(os.path.join(ROOT, k + '.svg'), 'w').write(svg(body))
    for k, (body, css) in ANIM.items():
        open(os.path.join(ROOT, 'a', k + '.svg'), 'w').write(svg(body, css))
    import json
    open(os.path.join(ROOT, 'index.json'), 'w').write(json.dumps({'emoji': {k: v[1] for k, v in EMOJI.items()}, 'gif': list(ANIM.keys())}))
    print(len(EMOJI), 'emoji,', len(ANIM), 'animated')

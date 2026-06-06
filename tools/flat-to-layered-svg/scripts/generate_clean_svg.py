#!/usr/bin/env python3
"""Generate a clean, layered SVG reconstruction of input/badge-ticket-rose-double.png.

This is the "hybrid vectorization" step: instead of tracing every pixel, it
recreates simple recognized shapes as editable SVG primitives/paths with stable
layer names.
"""
from pathlib import Path
import argparse

ROOT = Path(__file__).resolve().parents[1]


def svg(width=1254, height=1254):
    # Coordinate system matches the source image dimensions.
    return f'''<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}">
  <defs>
    <linearGradient id="ticketPink" x1="124" y1="369" x2="1146" y2="882" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f79bc2"/>
      <stop offset="1" stop-color="#f26f9c"/>
    </linearGradient>
    <linearGradient id="badgePink" x1="916" y1="244" x2="1178" y2="510" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#f05a8c"/>
      <stop offset="1" stop-color="#ec477d"/>
    </linearGradient>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="16" stdDeviation="16" flood-color="#c95880" flood-opacity="0.25"/>
    </filter>
    <filter id="badgeShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="10" stdDeviation="12" flood-color="#b94b71" flood-opacity="0.25"/>
    </filter>
  </defs>

  <g id="01_background_white">
    <rect width="100%" height="100%" fill="#ffffff"/>
  </g>

  <g id="02_shadow_ticket_soft">
    <rect x="124" y="369" width="1022" height="514" rx="88" fill="#d85f8b" opacity="0.18" filter="url(#softShadow)"/>
  </g>

  <g id="03_ticket_body_pink">
    <!-- The side notches are integrated into this single ticket silhouette,
         instead of being white circles placed on top. -->
    <path fill="url(#ticketPink)" d="M214 369 H1146 V547 C1106 547 1074 579 1074 621 C1074 663 1106 695 1146 695 V789 Q1146 883 1052 883 H218 Q124 883 124 789 V695 C164 695 196 663 196 621 C196 579 164 547 124 547 V459 Q124 369 214 369 Z"/>
  </g>

  <g id="04_ticket_bottom_shadow">
    <path fill="#d65f88" opacity="0.48" d="M124 789 C124 844 169 909 224 909 H1058 C1112 909 1146 852 1146 789 V804 C1146 853 1106 883 1052 883 H218 C166 883 124 841 124 789 Z"/>
  </g>

  <g id="05_ticket_cutout_left">
    <!-- Negative shape already carved into 03_ticket_body_pink. -->
  </g>

  <g id="06_ticket_cutout_right">
    <!-- Negative shape already carved into 03_ticket_body_pink. -->
  </g>

  <g id="07_divider_dashed_vertical">
    <line x1="797" y1="410" x2="797" y2="850" stroke="#ffffff" stroke-width="16" stroke-linecap="round" stroke-dasharray="28 34"/>
  </g>

  <g id="08_sparkle_top_left">
    <path fill="#ffffff" d="M231 417 C236 445 249 451 271 454 C249 459 236 466 231 491 C226 466 213 459 190 454 C213 451 226 445 231 417 Z"/>
  </g>

  <g id="09_text_ticket" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="104" font-weight="800" letter-spacing="18">
    <text x="274" y="570">TICKET</text>
  </g>

  <g id="10_face_cheek_left">
    <ellipse cx="302" cy="692" rx="41" ry="23" fill="#f06f9d" opacity="0.75"/>
  </g>

  <g id="11_face_cheek_right">
    <ellipse cx="650" cy="692" rx="41" ry="23" fill="#f06f9d" opacity="0.75"/>
  </g>

  <g id="12_face_eye_left">
    <circle cx="367" cy="646" r="24" fill="#87314d"/>
  </g>

  <g id="13_face_eye_right">
    <circle cx="586" cy="646" r="24" fill="#87314d"/>
  </g>

  <g id="14_face_mouth_smile">
    <path d="M432 693 C457 736 493 739 522 692" fill="none" stroke="#87314d" stroke-width="20" stroke-linecap="round"/>
  </g>

  <g id="15_sparkle_bottom_center">
    <path fill="#ffffff" d="M675 758 C679 778 689 782 706 784 C689 788 679 793 675 812 C671 793 661 788 644 784 C661 782 671 778 675 758 Z"/>
  </g>

  <g id="16_heart_white">
    <path fill="#ffffff" d="M948 715 C904 675 870 636 870 599 C870 568 891 550 914 550 C933 550 945 558 948 563 C959 554 974 550 988 550 C1016 550 1028 572 1028 599 C1028 638 997 675 948 715 Z"/>
  </g>

  <g id="17_text_event" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="56" font-weight="800" letter-spacing="8">
    <text x="853" y="802">EVENT</text>
  </g>

  <g id="18_badge_shadow_soft">
    <path filter="url(#badgeShadow)" fill="#d5537f" opacity="0.22" d="M1063 230 C1092 231 1102 250 1111 313 L1164 334 C1189 344 1197 376 1178 397 L1138 431 L1135 481 C1133 511 1103 525 1078 509 L1027 477 L970 490 C940 497 917 473 926 444 L945 389 L911 337 C894 311 914 281 945 281 H1005 L1035 243 C1048 233 1054 230 1063 230 Z"/>
  </g>

  <g id="19_badge_outline_white">
    <path fill="#ffffff" d="M1062 229 C1090 229 1101 246 1111 313 L1165 335 C1190 346 1198 376 1178 397 L1138 431 L1135 480 C1133 511 1102 524 1077 508 L1028 477 L970 490 C940 497 916 472 926 443 L946 389 L912 337 C894 309 914 280 945 280 H1005 L1036 243 C1049 233 1055 229 1062 229 Z"/>
  </g>

  <g id="20_badge_body_pink">
    <path fill="url(#badgePink)" d="M1062 244 C1085 244 1093 260 1102 318 L1158 340 C1179 349 1184 373 1168 389 L1124 427 L1126 476 C1126 501 1100 508 1082 496 L1027 458 L969 476 C945 483 931 462 938 441 L960 389 L922 331 C911 313 925 296 948 296 H1004 L1043 252 C1052 246 1058 244 1062 244 Z"/>
  </g>

  <g id="21_badge_text_x2" fill="#ffffff" font-family="Arial, Helvetica, sans-serif" font-size="84" font-weight="900">
    <text x="965" y="418">x2</text>
  </g>
</svg>
'''


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default=str(ROOT / "output" / "badge-ticket-clean-layered.svg"))
    args = parser.parse_args()
    out = Path(args.output)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(svg(), encoding="utf-8")
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()

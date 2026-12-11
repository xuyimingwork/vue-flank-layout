/** Caller-owned transition CSS. FlankLayout only forwards the name. */
export const transitionCss = `.flank-fade-enter-active,
.flank-fade-leave-active {
  transition: opacity 0.28s ease;
}

.flank-fade-enter-from,
.flank-fade-leave-to {
  opacity: 0;
}

.flank-slide-enter-active,
.flank-slide-leave-active {
  transition: opacity 0.28s ease, transform 0.28s ease;
}

.flank-slide-enter-from,
.flank-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (prefers-reduced-motion: reduce) {
  .flank-fade-enter-active,
  .flank-fade-leave-active,
  .flank-slide-enter-active,
  .flank-slide-leave-active {
    transition: none;
  }
}
`

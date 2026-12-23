// Feature bundle for LazyMotion, isolated in its own module so Next.js can
// split it into an async chunk. domAnimation is enough: nothing uses layout
// animations or drag.
export { domAnimation as default } from "framer-motion";

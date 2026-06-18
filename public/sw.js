// Service worker mínimo para tornar o BrainMatch instalável como PWA.
// (Estratégia de cache offline entra numa fase posterior.)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});

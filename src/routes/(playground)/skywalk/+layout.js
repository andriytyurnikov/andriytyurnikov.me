// Skywalk mounts DialKit's root itself (LabDials.svelte), after its panels and in production
// too, so the root layout's dev-only root stands aside here.
export const load = () => ({ ownsDialRoot: true });

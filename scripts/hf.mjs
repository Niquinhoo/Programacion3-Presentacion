// Lanza la CLI de HyperFrames con el Node instalado (22.17): el paquete pide 22.19 pero el render funciona igual.
// Uso: node scripts/hf.mjs <comando> (desde hyperframes/). Sin telemetría ni chequeo de versiones.
process.env.DO_NOT_TRACK = '1';
process.env.HYPERFRAMES_NO_TELEMETRY = '1';
process.env.HYPERFRAMES_NO_UPDATE_CHECK = '1';
process.env.HYPERFRAMES_SKIP_SKILLS = '1';
await import('../node_modules/hyperframes/dist/cli.js');

import { registerHooks } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const srcRoot = path.resolve(process.cwd(), 'src');
const serverOnlyEmpty = pathToFileURL(
  path.resolve(process.cwd(), 'node_modules/server-only/empty.js')
).href;

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/')) {
      const target = path.join(srcRoot, `${specifier.slice(2)}.ts`);
      return nextResolve(pathToFileURL(target).href, context);
    }
    if (
      specifier === 'next/headers' ||
      specifier === 'next/navigation' ||
      specifier === 'next/server'
    ) {
      return nextResolve(`${specifier}.js`, context);
    }
    if (specifier === 'server-only') {
      return nextResolve(serverOnlyEmpty, context);
    }
    return nextResolve(specifier, context);
  },
});

import path from 'node:path';
import { startProdServer } from 'vinext/server/prod-server';
await startProdServer({
  port: Number(process.env.PORT || 3000),
  host: process.env.HOST || '0.0.0.0',
  outDir: path.resolve('dist'),
});
